import { LightningElement, track } from 'lwc';
import saveResume from '@salesforce/apex/ResumeController.saveResume';

export default class ResumeForm extends LightningElement {
    currentStep = 1;
    totalSteps = 4;
    isSaving = false;
    idCounter = 0;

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
        }
    }

    handleNext() {
        if (this.currentStep === 1 && !this.formData.fullName) {
            this.showToast('Please enter your full name');
            return;
        }
        if (this.currentStep < this.totalSteps) {
            this.currentStep++;
        }
    }

    handlePrev() {
        if (this.currentStep > 1) {
            this.currentStep--;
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
            experiences: this.formData.experiences.filter(e => e.company && e.role),
            certifications: this.formData.certifications.filter(c => c.name),
            links: this.formData.links.filter(l => l.label && l.url)
        };

        saveResume({ resumeJson: JSON.stringify(payload) })
            .then(() => {
                this.dispatchEvent(new CustomEvent('saved'));
            })
            .catch(error => {
                this.showToast(error.body?.message || 'An error occurred while saving');
            })
            .finally(() => {
                this.isSaving = false;
            });
    }

    showToast(message) {
        // Simple inline toast for LWR sites (no lightning/platformShowToastEvent)
        const el = document.createElement('div');
        el.className = 'custom-toast';
        el.textContent = message;
        el.style.cssText = 'position:fixed;top:20px;left:50%;transform:translateX(-50%);background:#ef4444;color:#fff;padding:0.75rem 1.5rem;border-radius:8px;font-size:0.875rem;z-index:9999;animation:slideDown 0.3s ease';
        document.body.appendChild(el);
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => el.remove(), 3000);
    }
}
