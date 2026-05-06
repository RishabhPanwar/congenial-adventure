import { LightningElement, api, track } from 'lwc';
import saveResume from '@salesforce/apex/ResumeController.saveResume';

export default class ResumeForm extends LightningElement {
    currentStep = 1;
    totalSteps = 4;
    isSaving = false;
    idCounter = 0;
    _resumeData = null;
    _initialized = false;
    isDark = false;

    @api
    get resumeData() {
        return this._resumeData;
    }
    set resumeData(value) {
        this._resumeData = value;
        if (value && !this._initialized) {
            this._initialized = true;
            this.prefillFromResume(value);
        }
    }

    @track formData = {
        fullName: '',
        title: '',
        email: '',
        phone: '',
        location: '',
        summary: '',
        skills: [],
        experiences: [],
        certifications: [],
        links: []
    };

    connectedCallback() {
        this.isDark = localStorage.getItem('resumeTheme') === 'dark';
        this._themeHandler = (e) => { this.isDark = e.detail.theme === 'dark'; };
        window.addEventListener('themechange', this._themeHandler);
    }

    disconnectedCallback() {
        window.removeEventListener('themechange', this._themeHandler);
    }

    prefillFromResume(resume) {
        this.formData = {
            fullName: resume.fullName || '',
            title: resume.title || '',
            email: resume.email || '',
            phone: resume.phone || '',
            location: resume.location || '',
            summary: resume.summary || '',
            skills: (resume.skills || []).map(s => ({
                id: this.generateId(),
                name: s.Name || '',
                category: s.Category__c || ''
            })),
            experiences: (resume.experiences || []).map(e => ({
                id: this.generateId(),
                company: e.Name || '',
                role: e.Role__c || '',
                description: e.Description__c || '',
                startDate: e.Start_Date__c || '',
                endDate: e.End_Date__c || '',
                isCurrent: e.Is_Current__c || false
            })),
            certifications: (resume.certifications || []).map(c => ({
                id: this.generateId(),
                name: c.Name || '',
                issuingOrg: c.Issuing_Organization__c || '',
                dateAchieved: c.Date_Achieved__c || '',
                credentialUrl: c.Credential_URL__c || ''
            })),
            links: (resume.links || []).map(l => ({
                id: this.generateId(),
                label: l.Name || '',
                url: l.URL__c || '',
                iconName: l.Icon_Name__c || ''
            }))
        };
        this._summaryNeedsSync = true;
    }

    renderedCallback() {
        if (this._summaryNeedsSync && this.formData.summary) {
            const textarea = this.template.querySelector('textarea[data-field="summary"]');
            if (textarea) {
                textarea.value = this.formData.summary;
                this._summaryNeedsSync = false;
            }
        }
        if (this._expDescNeedsSync) {
            const textareas = this.template.querySelectorAll('textarea[data-field="description"]');
            if (textareas.length > 0) {
                this.formData.experiences.forEach(exp => {
                    if (exp.description) {
                        const ta = this.template.querySelector(`textarea[data-id="${exp.id}"][data-field="description"]`);
                        if (ta && !ta.value) {
                            ta.value = exp.description;
                        }
                    }
                });
                this._expDescNeedsSync = false;
            }
        }
    }

    get formContainerClass() {
        return `form-container ${this.isDark ? 'dark' : ''}`;
    }

    get steps() {
        const labels = ['Details', 'Skills', 'Experience', 'Certs & Links'];
        return labels.map((label, i) => ({
            number: i + 1,
            label,
            completed: i + 1 < this.currentStep,
            className: `step-item ${i + 1 === this.currentStep ? 'active' : ''} ${i + 1 < this.currentStep ? 'completed' : ''}`
        }));
    }

    get isStep1() { return this.currentStep === 1; }
    get isStep2() { return this.currentStep === 2; }
    get isStep3() { return this.currentStep === 3; }
    get isStep4() { return this.currentStep === 4; }
    get isLastStep() { return this.currentStep === this.totalSteps; }

    generateId() {
        this.idCounter++;
        return 'item-' + this.idCounter + '-' + Date.now();
    }

    handleInputChange(event) {
        const field = event.target.dataset.field;
        this.formData = { ...this.formData, [field]: event.target.value };
    }

    handleRepeaterChange(event) {
        const { id, field, section } = event.target.dataset;
        this.formData = {
            ...this.formData,
            [section]: this.formData[section].map(item =>
                item.id === id ? { ...item, [field]: event.target.value } : item
            )
        };
    }

    handleCheckboxChange(event) {
        const { id, field, section } = event.target.dataset;
        this.formData = {
            ...this.formData,
            [section]: this.formData[section].map(item =>
                item.id === id ? { ...item, [field]: event.target.checked } : item
            )
        };
    }

    handleAddItem(event) {
        const section = event.currentTarget.dataset.section;
        const templates = {
            skills: { name: '', category: '' },
            experiences: { company: '', role: '', description: '', startDate: '', endDate: '', isCurrent: false },
            certifications: { name: '', issuingOrg: '', dateAchieved: '', credentialUrl: '' },
            links: { label: '', url: '', iconName: '' }
        };
        const newItem = { ...templates[section], id: this.generateId() };
        this.formData = {
            ...this.formData,
            [section]: [...this.formData[section], newItem]
        };
    }

    handleRemoveItem(event) {
        const { id, section } = event.currentTarget.dataset;
        this.formData = {
            ...this.formData,
            [section]: this.formData[section].filter(item => item.id !== id)
        };
    }

    handleStepClick(event) {
        const step = parseInt(event.currentTarget.dataset.step, 10);
        if (step < this.currentStep) {
            this.currentStep = step;
            if (step === 3) {
                this._expDescNeedsSync = true;
            }
        }
    }

    handleNext() {
        if (this.currentStep === 1 && !this.formData.fullName) {
            this.showToast('Please enter your full name');
            return;
        }
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
            if (this.currentStep === 3) {
                this._expDescNeedsSync = true;
            }
        }
    }

    handlePrev() {
        if (this.currentStep > 1) {
            this.currentStep--;
            if (this.currentStep === 1) {
                this._summaryNeedsSync = true;
            }
            if (this.currentStep === 3) {
                this._expDescNeedsSync = true;
            }
        }
    }

    handleSave() {
        if (!this.formData.fullName || !this.formData.title) {
            this.showToast('Full name and title are required');
            return;
        }
        this.isSaving = true;

        const payload = {
            ...this.formData,
            skills: this.formData.skills.filter(s => s.name),
            experiences: this.formData.experiences
                .filter(e => e.company || e.role)
                .map(e => ({
                    ...e,
                    startDate: e.startDate || null,
                    endDate: e.endDate || null
                })),
            certifications: this.formData.certifications
                .filter(c => c.name)
                .map(c => ({
                    ...c,
                    dateAchieved: c.dateAchieved || null
                })),
            links: this.formData.links.filter(l => l.label || l.url)
        };

        saveResume({ resumeJson: JSON.stringify(payload) })
            .then(() => {
                this.showToast('Resume saved successfully!', 'success');
                this._initialized = false;
                this.dispatchEvent(new CustomEvent('saved'));
            })
            .catch(error => {
                this.showToast(error.body?.message || 'An error occurred while saving');
            })
            .finally(() => {
                this.isSaving = false;
            });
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
