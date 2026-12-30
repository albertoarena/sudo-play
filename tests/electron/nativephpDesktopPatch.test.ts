// @vitest-environment node
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// NativePHP ships its Electron main process as compiled JS in dist/, and the
// build uses it as is. Our Composer patch adds electron.log to it. These
// checks fail if an update to nativephp/desktop drops or half-applies it.
const dist = join(__dirname, '../../vendor/nativephp/desktop/resources/electron/electron-plugin/dist');

function source(file: string): string {
    return readFileSync(join(dist, file), 'utf8');
}

describe('nativephp desktop patch', () => {
    it('copies the console to electron.log in a packaged app', () => {
        const main = source('index.js');

        expect(main).toContain("from './server/electronLog.js'");
        expect(main).toMatch(/if \(app\.isPackaged\) \{\s+copyConsoleTo\(createLogFile\(join\(app\.getPath\('userData'\), 'storage', 'logs', 'electron\.log'\)\)\);/);
    });

    it('leaves the PHP server restart to NativePHP', () => {
        const main = source('index.js');

        expect(main).toContain('this.phpWatchdog = new PhpServerWatchdog(');
        expect(main).not.toContain('markQuitting');
        expect(existsSync(join(dist, 'server/phpServerWatchdog.js'))).toBe(false);
    });
});
