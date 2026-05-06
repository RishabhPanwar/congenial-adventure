import { LightningElement, wire } from 'lwc';
import isAuthenticated from '@salesforce/apex/ResumeController.isAuthenticated';
import getUserProfile from '@salesforce/apex/ResumeController.getUserProfile';
import BasePath from '@salesforce/community/basePath';

export default class ResumeHeader extends LightningElement {
    isLoggedIn = false;
    displayName = '';
    isDark = false;

    connectedCallback() {
        const saved = localStorage.getItem('resumeTheme');
        if (saved === 'dark') {
            this.isDark = true;
            this.applyTheme('dark');
        }
    }

    @wire(isAuthenticated)
    wiredAuth({ data }) {
        if (data !== undefined) {
            this.isLoggedIn = data;
            if (data) {
                this.loadProfile();
            }
        }
    }

    loadProfile() {
        getUserProfile()
            .then(result => {
                if (result) {
                    const first = result.firstName || '';
                    const last = result.lastName || '';
                    this.displayName = `${first} ${last}`.trim() || 'User';
                }
            })
            .catch(() => {
                this.displayName = 'User';
            });
    }

    get headerClass() {
        return `site-header ${this.isDark ? 'dark' : ''}`;
    }

    get homeUrl() {
        const base = BasePath || '';
        return `${base}/`;
    }

    get loginUrl() {
        const base = BasePath || '';
        return `${base}/login`;
    }

    handleToggleTheme() {
        this.isDark = !this.isDark;
        const theme = this.isDark ? 'dark' : 'light';
        localStorage.setItem('resumeTheme', theme);
        this.applyTheme(theme);
    }

    applyTheme(theme) {
        if (theme === 'dark') {
            document.body.classList.add('site-dark-theme');
            document.body.style.backgroundColor = '#0f172a';
            document.body.style.color = '#f1f5f9';
        } else {
            document.body.classList.remove('site-dark-theme');
            document.body.style.backgroundColor = '';
            document.body.style.color = '';
        }
        window.dispatchEvent(new CustomEvent('themechange', { detail: { theme } }));
    }

    handleProfileClick() {
        window.dispatchEvent(new CustomEvent('showprofile'));
    }

    handleLogout() {
        const base = BasePath || '';
        window.location.href = `${base}/secur/logout.jsp`;
    }
}
