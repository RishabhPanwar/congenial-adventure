import { LightningElement, wire } from 'lwc';
import getMyResume from '@salesforce/apex/ResumeController.getMyResume';
import isAuthenticated from '@salesforce/apex/ResumeController.isAuthenticated';
import togglePublicAccess from '@salesforce/apex/ResumeController.togglePublicAccess';
import BasePath from '@salesforce/community/basePath';

export default class ResumeHome extends LightningElement {
    isLoading = true;
    isAuthenticated = false;
    resume = null;
    activeTab = 'myResume';

    @wire(isAuthenticated)
    wiredAuth({ data, error }) {
        if (data !== undefined) {
            this.isAuthenticated = data;
            if (data) {
                this.loadResume();
            } else {
                this.isLoading = false;
            }
        } else if (error) {
            this.isLoading = false;
        }
    }

    loadResume() {
        getMyResume()
            .then(result => {
                this.resume = result;
            })
            .catch(() => {
                this.resume = null;
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    get hasResume() {
        return this.resume !== null;
    }

    get showMyResume() {
        return this.activeTab === 'myResume';
    }

    get showCreateForm() {
        return this.activeTab === 'create';
    }

    get createTabLabel() {
        return this.hasResume ? 'Edit Resume' : 'Create Resume';
    }

    get myResumeTabClass() {
        return `tab-btn ${this.activeTab === 'myResume' ? 'active' : ''}`;
    }

    get createResumeTabClass() {
        return `tab-btn ${this.activeTab === 'create' ? 'active' : ''}`;
    }

    get tabIndicatorStyle() {
        return this.activeTab === 'myResume' ? 'left: 0%;' : 'left: 50%;';
    }

    get initials() {
        if (!this.resume?.fullName) return '?';
        return this.resume.fullName.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    get skillCount() {
        return this.resume?.skills?.length || 0;
    }

    get experienceCount() {
        return this.resume?.experiences?.length || 0;
    }

    get certCount() {
        return this.resume?.certifications?.length || 0;
    }

    get resumeUrl() {
        return this.resume?.urlSlug ? `article?slug=${this.resume.urlSlug}` : '#';
    }

    get publicUrl() {
        if (!this.resume?.urlSlug) return '';
        const origin = window.location.origin;
        const base = BasePath || '';
        return `${origin}${base}/article?slug=${this.resume.urlSlug}`;
    }

    handleTogglePublic(event) {
        const newValue = event.target.checked;
        togglePublicAccess({ resumeId: this.resume.id, isPublic: newValue })
            .then(() => {
                this.resume = { ...this.resume, isPublic: newValue };
            })
            .catch(error => {
                event.target.checked = !newValue;
                this.showToast(error.body?.message || 'Failed to update public access');
            });
    }

    handleCopyLink() {
        navigator.clipboard.writeText(this.publicUrl).then(() => {
            this.showToast('Link copied to clipboard!', 'success');
        });
    }

    showToast(message, variant) {
        const el = document.createElement('div');
        el.className = 'custom-toast';
        el.textContent = message;
        const bg = variant === 'success' ? '#10b981' : '#ef4444';
        el.style.cssText = `position:fixed;top:20px;left:50%;transform:translateX(-50%);background:${bg};color:#fff;padding:0.75rem 1.5rem;border-radius:8px;font-size:0.875rem;z-index:9999;animation:slideDown 0.3s ease`;
        document.body.appendChild(el);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => el.remove(), 3000);
    }

    handleMyResumeTab() {
        this.activeTab = 'myResume';
    }

    handleCreateTab() {
        this.activeTab = 'create';
    }

    handleResumeSaved() {
        this.activeTab = 'myResume';
        this.isLoading = true;
        this.loadResume();
    }
}
