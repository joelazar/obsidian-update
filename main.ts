import { Plugin, Notice } from 'obsidian';

export default class AutoUpdatePlugin extends Plugin {
    async onload() {

        // Add command to update all community plugins
        this.addCommand({
            id: 'update-all-plugins',
            name: 'Update all community plugins',
            callback: async () => {
                await this.updateAllPlugins();
            }
        });

        // Add command to update all themes
        this.addCommand({
            id: 'update-all-themes',
            name: 'Update all themes',
            callback: async () => {
                await this.updateAllThemes();
            }
        });

        // Add command to update both plugins and themes
        this.addCommand({
            id: 'update-all',
            name: 'Update all plugins and themes',
            callback: async () => {
                await this.updateAll();
            }
        });

        // Add command to check for updates
        this.addCommand({
            id: 'check-for-updates',
            name: 'Check for plugin and theme updates',
            callback: async () => {
                await this.checkForUpdates();
            }
        });
    }

    async checkForUpdates() {
        try {
            const plugins = (this.app as any).plugins;

            if (plugins.enabledPlugins && plugins.manifests) {
                await plugins.checkForUpdates();
            }
        } catch (error) {
            new Notice('Error checking for updates');
        }
    }

    async clickButtonLabel(toClick: string): Promise<boolean> {
        const buttons = Array.from(document.querySelectorAll('.mod-cta'));
        for (const el of buttons) {
            const label = (el.textContent || '').trim();
            if (label.startsWith(toClick)) {
                (el as HTMLElement).click();
                return true;
            }
        }
        return false;
    }

    async waitUntilGone(selector: string, interval = 100, timeout = 15000): Promise<void> {
        const start = Date.now();
        while (!document.querySelector(selector)) {
            if (Date.now() - start > timeout) {
                console.error(`Timeout waiting for ${selector} to appear`);
                return;
            }
            await new Promise(r => setTimeout(r, interval));
        }
        while (document.querySelector(selector)) {
            if (Date.now() - start > timeout) {
                console.error(`Timeout waiting for ${selector} to disappear`);
                return;
            }
            await new Promise(r => setTimeout(r, interval));
        }
    }

    async checkUpdates(tabId: string): Promise<void> {
        (this.app as any).setting.openTabById(tabId);
        await this.clickButtonLabel("Check for updates");
        await this.waitUntilGone('.vertical-tab-content.is-loading');
        await this.clickButtonLabel("Update all");
    }

    async updateAllPlugins() {
        try {
            (this.app as any).setting.open();
            await this.checkUpdates("community-plugins");
            (this.app as any).setting.close();
        } catch (error) {
            new Notice('Error updating plugins');
        }
    }

    async updateAllThemes() {
        try {
            (this.app as any).setting.open();
            await this.checkUpdates("appearance");
            (this.app as any).setting.close();
        } catch (error) {
            new Notice('Error updating themes');
        }
    }

    async updateAll() {
        try {
            (this.app as any).setting.open();
            await this.checkUpdates("community-plugins");
            await this.checkUpdates("appearance");
            (this.app as any).setting.close();
        } catch (error) {
            new Notice('Error updating');
        }
    }

    onunload() {
    }
}
