'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const asar = require('@electron/asar');
const { patch, revert } = require('../patch.js');

function digest(file) { return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex'); }
async function fixture(root, label, version = '2.32.1') {
  const installDir = path.join(root, label);
  const source = path.join(installDir, 'source');
  const resources = path.join(installDir, 'resources');
  fs.mkdirSync(path.join(source, 'dist'), { recursive: true });
  fs.mkdirSync(path.join(source, 'native'), { recursive: true });
  fs.mkdirSync(resources, { recursive: true });
  fs.writeFileSync(path.join(source, 'package.json'), JSON.stringify({ name: 'synthetic-antigravity-fixture', version }));
  for (const name of ['preload', 'main', 'menu', 'tray', 'updater', 'provisionSplash', 'ipcHandlers']) {
    fs.writeFileSync(path.join(source, 'dist', name + '.js'), "'use strict';\nconst fixtureValue = 1;\n");
  }
  if (['2.40.0', '2.41.0', '2.41.1'].includes(version)) fs.writeFileSync(path.join(source, 'dist', 'utils.js'),
    'function resolveActiveLsBaseUrl() {}\n    const additionalArguments = [];\n');
  fs.writeFileSync(path.join(source, 'native', 'fixture.node'), Buffer.from([0, 1, 2, 255, 42]));
  const app = path.join(resources, 'app.asar');
  await asar.createPackageWithOptions(source, app, { unpack: '**/*.node' });
  return { installDir, resources, app, backup: app + '.bak', metadata: app + '.bak.json', native: app + '.unpacked/native/fixture.node' };
}

async function main() {
  if (process.platform !== 'win32') {
    await assert.rejects(patch({ noKill: true }), /仅支持 Windows/);
    await assert.rejects(revert({ noKill: true }), /仅支持 Windows/);
    console.log('Platform guards passed; Windows archive fixtures skipped.');
    return;
  }
  const temporaryRoot = fs.realpathSync(os.tmpdir());
  const root = fs.mkdtempSync(path.join(temporaryRoot, 'antigravity-patch-test-'));
  try {
    const initial = await fixture(root, 'repeat');
    const original = digest(initial.app), native = digest(initial.native);
    await assert.rejects(patch({ installDir: initial.installDir, noKill: true, expectedAppSha256: '0'.repeat(64) }), /客户端文件在汉化期间发生变化/);
    assert.equal(fs.existsSync(initial.backup), false);
    await assert.rejects(patch({
      installDir: initial.installDir,
      noKill: true,
      expectedAppSha256: original,
      beforeCommit() { throw new Error('The client launched before replacement'); },
    }), /client launched before replacement/);
    assert.equal(digest(initial.app), original);
    await patch({ installDir: initial.installDir, noKill: true });
    const first = digest(initial.app);
    assert.notEqual(first, original);
    assert.equal(digest(initial.backup), original);
    assert.equal(JSON.parse(fs.readFileSync(initial.metadata)).sha256, original);
    assert.equal(digest(initial.native), native);
    await patch({ installDir: initial.installDir, noKill: true });
    assert.equal(digest(initial.app), first, 'Repeated patch must rebuild from the original, without accumulating changes');
    assert.equal(digest(initial.backup), original);
    assert.equal(digest(initial.native), native);
    await revert({ installDir: initial.installDir, noKill: true });
    assert.equal(digest(initial.app), original, 'Revert must restore the exact original bytes');
    assert.equal(digest(initial.native), native);

    // Upstream legacy backups have no hash record; accept only the exact
    // supported version and patch-free layout, then create the record.
    await patch({ installDir: initial.installDir, noKill: true });
    fs.unlinkSync(initial.metadata);
    await patch({ installDir: initial.installDir, noKill: true });
    assert.equal(digest(initial.app), first);
    assert.equal(JSON.parse(fs.readFileSync(initial.metadata)).sha256, original);
    const metadata = JSON.parse(fs.readFileSync(initial.metadata));
    metadata.sha256 = '0'.repeat(64);
    fs.writeFileSync(initial.metadata, JSON.stringify(metadata));
    await assert.rejects(patch({ installDir: initial.installDir, noKill: true }), /校验失败/);
    await assert.rejects(revert({ installDir: initial.installDir, noKill: true }), /校验失败/);
    assert.equal(digest(initial.app), first);

    const missing = await fixture(root, 'missing-backup');
    await patch({ installDir: missing.installDir, noKill: true });
    const missingHash = digest(missing.app);
    fs.unlinkSync(missing.backup);
    await assert.rejects(patch({ installDir: missing.installDir, noKill: true }), /不能从已汉化客户端创建英文备份/);
    assert.equal(digest(missing.app), missingHash);
    assert.equal(fs.existsSync(missing.backup), false);

    const updated = await fixture(root, 'updated-2.32.2', '2.32.2');
    const updatedOriginal = digest(updated.app);
    await assert.rejects(patch({ installDir: updated.installDir, clientVersion: '2.32.1' }), /适配 Antigravity 2.32.1，当前客户端为 2.32.2/);
    assert.equal(digest(updated.app), updatedOriginal);
    assert.equal(fs.existsSync(updated.backup), false);
    await patch({ installDir: updated.installDir, clientVersion: '2.32.2' });
    assert.equal(JSON.parse(fs.readFileSync(updated.metadata)).version, '2.32.2');
    const updatedPatched = digest(updated.app);
    await assert.rejects(revert({ installDir: updated.installDir, clientVersion: '2.32.1' }), /适配 Antigravity 2.32.1，当前客户端为 2.32.2/);
    assert.equal(digest(updated.app), updatedPatched);
    await revert({ installDir: updated.installDir, clientVersion: '2.32.2' });
    assert.equal(digest(updated.app), updatedOriginal, '2.32.2 must restore its own original archive');

    const current = await fixture(root, 'updated-2.40.0', '2.40.0');
    const original240 = digest(current.app);
    await assert.rejects(patch({ installDir: current.installDir, clientVersion: '2.39.0' }), /适配 Antigravity 2.39.0，当前客户端为 2.40.0/);
    assert.equal(fs.existsSync(current.backup), false);
    await patch({ installDir: current.installDir, clientVersion: '2.40.0' });
    assert.equal(digest(current.backup), original240);
    await revert({ installDir: current.installDir, clientVersion: '2.40.0' });
    assert.equal(digest(current.app), original240);

    const candidate = await fixture(root, 'updated-2.41.0', '2.41.0');
    const original241 = digest(candidate.app);
    await assert.rejects(patch({ installDir: candidate.installDir, clientVersion: '2.40.0' }), /适配 Antigravity 2.40.0，当前客户端为 2.41.0/);
    assert.equal(fs.existsSync(candidate.backup), false);
    const first241 = await patch({ installDir: candidate.installDir, clientVersion: '2.41.0' });
    asar.uncache(candidate.app);
    assert.match(asar.extractFile(candidate.app, 'dist/utils.js').toString(), /--ag-zh-hub-port=/);
    assert.equal((await patch({ installDir: candidate.installDir, clientVersion: '2.41.0' })).sha256, first241.sha256);
    await revert({ installDir: candidate.installDir, clientVersion: '2.41.0' });
    assert.equal(digest(candidate.app), original241);

    const hotfix = await fixture(root, 'official-hotfix-2.41.1', '2.41.1');
    const original2411 = digest(hotfix.app);
    await assert.rejects(patch({ installDir: hotfix.installDir, clientVersion: '2.41.0' }), /适配 Antigravity 2.41.0，当前客户端为 2.41.1/);
    assert.equal(fs.existsSync(hotfix.backup), false);
    const first2411 = await patch({ installDir: hotfix.installDir, clientVersion: '2.41.1' });
    asar.uncache(hotfix.app);
    assert.match(asar.extractFile(hotfix.app, 'dist/utils.js').toString(), /--ag-zh-hub-port=/);
    assert.equal((await patch({ installDir: hotfix.installDir, clientVersion: '2.41.1' })).sha256, first2411.sha256);
    await assert.rejects(revert({ installDir: hotfix.installDir, clientVersion: '2.41.0' }), /适配 Antigravity 2.41.0，当前客户端为 2.41.1/);
    await revert({ installDir: hotfix.installDir, clientVersion: '2.41.1' });
    assert.equal(digest(hotfix.app), original2411);

    const unsupported = await fixture(root, 'unsupported', '2.99.0');
    const unknownHash = digest(unsupported.app);
    await assert.rejects(patch({ installDir: unsupported.installDir, noKill: true }), /不支持 Antigravity 2.99.0/);
    await assert.rejects(revert({ installDir: unsupported.installDir, noKill: true }), /不支持 Antigravity 2.99.0/);
    assert.equal(digest(unsupported.app), unknownHash);
    assert.equal(fs.existsSync(unsupported.backup), false);

    const linked = await fixture(root, 'linked-unpacked');
    const linkedHash = digest(linked.app);
    const linkTarget = path.join(root, 'outside-unpacked');
    fs.mkdirSync(linkTarget);
    fs.symlinkSync(linkTarget, path.join(linked.app + '.unpacked', 'external-resource'), 'junction');
    await assert.rejects(patch({ installDir: linked.installDir, noKill: true }), /外置资源含链接/);
    assert.equal(digest(linked.app), linkedHash);

    const invalidBackup = await fixture(root, 'invalid-backup');
    await patch({ installDir: invalidBackup.installDir, noKill: true });
    const invalidHash = digest(invalidBackup.app);
    fs.copyFileSync(invalidBackup.app, invalidBackup.backup);
    await assert.rejects(patch({ installDir: invalidBackup.installDir, noKill: true }), /备份已包含汉化补丁/);
    await assert.rejects(revert({ installDir: invalidBackup.installDir, noKill: true }), /备份已包含汉化补丁/);
    assert.equal(digest(invalidBackup.app), invalidHash);
    console.log('Archive safety passed: repeatable rebuild, exact revert, native preservation, legacy metadata, external resource junction rejection, invalid backup rejection, unsupported version rejection.');
  } finally {
    if (path.dirname(fs.realpathSync(root)) !== temporaryRoot || fs.lstatSync(root).isSymbolicLink()) throw new Error('Test cleanup containment check failed');
    fs.rmSync(root, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
