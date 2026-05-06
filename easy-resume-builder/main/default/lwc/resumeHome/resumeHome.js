import { LightningElement, wire } from 'lwc';
import getMyResume from '@salesforce/apex/ResumeController.getMyResume';
import isAuthenticated from '@salesforce/apex/ResumeController.isAuthenticated';
import togglePublicAccess from '@salesforce/apex/ResumeController.togglePublicAccess';
import getUserProfile from '@salesforce/apex/ResumeController.getUserProfile';
import updateUserProfile from '@salesforce/apex/ResumeController.updateUserProfile';
import BasePath from '@salesforce/community/basePath';

export default class ResumeHome extends LightningElement {
    isLoading = true;
    isAuthenticated = false;
    resume = null;
    activeTab = 'myResume';
    isDark = false;
    userProfile = {};
    isEditing = false;
    isSaving = false;
    editFirstName = '';
    editLastName = '';
    editPhone = '';

    connectedCallback() {
        this.isDark = localStorage.getItem('resumeTheme') === 'dark';
        if (this.isDark) {
            this.applyDarkToHost(true);
        }
        this._themeHandler = this.handleThemeEvent.bind(this);
        this._profileHandler = this.handleProfileEvent.bind(this);
        window.addEventListener('themechange', this._themeHandler);
        window.addEventListener('showprofile', this._profileHandler);
    }

    disconnectedCallback() {
        window.removeEventListener('themechange', this._themeHandler);
        window.removeEventListener('showprofile', this._profileHandler);
    }

    handleThemeEvent(event) {
        this.isDark = event.detail.theme === 'dark';
        this.applyDarkToHost(this.isDark);
    }

    applyDarkToHost(dark) {
        const host = this.template.host;
        if (host) {
            host.style.backgroundColor = dark ? '#0f172a' : '';
        }
    }

    handleProfileEvent() {
        this.activeTab = 'profile';
    }

    @wire(isAuthenticated)
    wiredAuth({ data, error }) {
        if (data !== undefined) {
            this.isAuthenticated = data;
            if (data) {
                this.loadData();
            } else {
                this.isLoading = false;
            }
        } else if (error) {
            this.isLoading = false;
        }
    }

    loadData() {
        Promise.all([
            getMyResume(),
            getUserProfile()
        ]).then(([resumeResult, profileResult]) => {
            this.resume = resumeResult;
            this.userProfile = profileResult || {};
        }).catch(() => {
            this.resume = null;
            this.userProfile = {};
        }).finally(() => {
            this.isLoading = false;
        });
    }

    get appShellClass() {
        return `app-shell ${this.isDark ? 'dark' : ''}`;
    }

    get hasResume() {
        return this.resume !== null;
    }

    get showProfile() {
        return this.activeTab === 'profile';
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

    get resumeNavClass() {
        return `nav-item ${this.activeTab === 'myResume' ? 'active' : ''}`;
    }

    get createNavClass() {
        return `nav-item ${this.activeTab === 'create' ? 'active' : ''}`;
    }

    get initials() {
        if (!this.resume?.fullName) return '?';
        return this.resume.fullName.split(' ').map(w => w[0]).join('').toUpperCase().substring(0, 2);
    }

    get userInitials() {
        const f = this.userProfile?.firstName?.[0] || '';
        const l = this.userProfile?.lastName?.[0] || '';
        return (f + l).toUpperCase() || '?';
    }

    get phoneDisplay() {
        return this.userProfile?.phone || '—';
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

    handleMyResumeTab() {
        this.activeTab = 'myResume';
    }

    handleCreateTab() {
        this.activeTab = 'create';
    }

    handleEditProfile() {
        this.editFirstName = this.userProfile.firstName || '';
        this.editLastName = this.userProfile.lastName || '';
        this.editPhone = this.userProfile.phone || '';
        this.isEditing = true;
    }

    handleCancelEdit() {
        this.isEditing = false;
    }

    handleFirstNameChange(event) {
        this.editFirstName = event.target.value;
    }

    handleLastNameChange(event) {
        this.editLastName = event.target.value;
    }

    handlePhoneChange(event) {
        this.editPhone = event.target.value;
    }

    handleSaveProfile() {
        if (!this.editLastName.trim()) {
            this.showToast('Last name is required');
            return;
        }
        this.isSaving = true;
        updateUserProfile({
            firstName: this.editFirstName,
            lastName: this.editLastName,
            phone: this.editPhone
        })
            .then(result => {
                this.userProfile = result;
                this.isEditing = false;
                this.showToast('Profile updated successfully', 'success');
            })
            .catch(error => {
                this.showToast(error.body?.message || 'Failed to update profile');
            })
            .finally(() => {
                this.isSaving = false;
            });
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

    handleResumeSaved() {
        this.activeTab = 'myResume';
        this.isLoading = true;
        this.loadData();
    }

    showToast(message, variant) {
        const el = document.createElement('div');
        el.textContent = message;
        const bg = variant === 'success' ? '#10b981' : '#ef4444';
        el.style.cssText = `position:fixed;top:24px;right:24px;background:${bg};color:#fff;padding:0.875rem 1.5rem;border-radius:10px;font-size:0.875rem;font-weight:500;z-index:9999;box-shadow:0 10px 40px rgba(0,0,0,0.15)`;
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 3000);
    }
}
