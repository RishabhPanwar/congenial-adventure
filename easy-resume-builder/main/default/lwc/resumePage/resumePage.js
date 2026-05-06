import { LightningElement, wire } from 'lwc';
import { CurrentPageReference } from 'lightning/navigation';
import getResumeBySlug from '@salesforce/apex/ResumeController.getResumeBySlug';

export default class ResumePage extends LightningElement {
    resume;
    isLoading = true;
    hasError = false;
    urlSlug;

    @wire(CurrentPageReference)
    handlePageReference(pageRef) {
        if (pageRef) {
            this.urlSlug = pageRef.state?.slug || pageRef.attributes?.urlName || pageRef.attributes?.recordId;
            if (this.urlSlug) {
                this.fetchResume();
            } else {
                this.isLoading = false;
                this.hasError = true;
            }
        }
    }

    fetchResume() {
        this.isLoading = true;
        this.hasError = false;

        getResumeBySlug({ urlSlug: this.urlSlug })
            .then(result => {
                if (result) {
                    this.resume = this.processResume(result);
                } else {
                    this.hasError = true;
                }
            })
            .catch(() => {
                this.hasError = true;
            })
            .finally(() => {
                this.isLoading = false;
            });
    }

    processResume(data) {
        const processed = { ...data };
        if (processed.experiences) {
            processed.experiences = processed.experiences.map(exp => ({
                ...exp,
                dateRange: this.formatDateRange(exp.Start_Date__c, exp.End_Date__c, exp.Is_Current__c)
            }));
        }
        return processed;
    }

    formatDateRange(startDate, endDate, isCurrent) {
        const formatDate = (d) => {
            if (!d) return '';
            const date = new Date(d);
            return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
        };
        const start = formatDate(startDate);
        const end = isCurrent ? 'Present' : formatDate(endDate);
        return start && end ? `${start} - ${end}` : start || end;
    }

    handleDownloadPdf() {
        const content = this.template.querySelector('.resume-layout');
        if (content) {
            window.print();
        }
    }
}
