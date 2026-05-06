import { LightningElement, wire } from 'lwc';
import getMyResume from '@salesforce/apex/ResumeController.getMyResume';
import isAuthenticated from '@salesforce/apex/ResumeController.isAuthenticated';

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
