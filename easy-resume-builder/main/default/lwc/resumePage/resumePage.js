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
        if (!this.resume) return;
        const r = this.resume;

        const skillsHtml = (r.skills || []).map(s =>
            `<span class="skill-tag">${this.escapeHtml(s.Name)}${s.Category__c ? ` <small>(${this.escapeHtml(s.Category__c)})</small>` : ''}</span>`
        ).join('');

        const experiencesHtml = (r.experiences || []).map(exp =>
            `<div class="exp-item">
                <div class="exp-header">
                    <div>
                        <h3 class="exp-role">${this.escapeHtml(exp.Role__c || '')}</h3>
                        <p class="exp-company">${this.escapeHtml(exp.Name || '')}</p>
                    </div>
                    <span class="exp-date">${this.escapeHtml(exp.dateRange || '')}</span>
                </div>
                ${exp.Description__c ? `<p class="exp-desc">${this.escapeHtml(exp.Description__c)}</p>` : ''}
            </div>`
        ).join('');

        const certsHtml = (r.certifications || []).map(c =>
            `<div class="cert-item">
                <strong>${this.escapeHtml(c.Name)}</strong>
                ${c.Issuing_Organization__c ? `<span> — ${this.escapeHtml(c.Issuing_Organization__c)}</span>` : ''}
                ${c.Date_Achieved__c ? `<span class="cert-date">${new Date(c.Date_Achieved__c).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</span>` : ''}
            </div>`
        ).join('');

        const linksHtml = (r.links || []).map(l =>
            `<div class="link-item">
                <a href="${this.escapeHtml(l.URL__c || '#')}">${this.escapeHtml(l.Name)}</a>
            </div>`
        ).join('');

        const html = `<!DOCTYPE html>
<html>
<head>
<title>${this.escapeHtml(r.fullName)} - Resume</title>
<style>
* { margin: 0; padding: 0; box-sizing: border-box; }
body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #1e293b; line-height: 1.5; padding: 0; }
.resume { max-width: 800px; margin: 0 auto; padding: 40px 50px; }
.header { text-align: center; margin-bottom: 30px; padding-bottom: 20px; border-bottom: 2px solid #6366f1; }
.name { font-size: 28px; font-weight: 800; color: #0f172a; margin-bottom: 4px; letter-spacing: -0.02em; }
.title { font-size: 16px; color: #6366f1; font-weight: 600; margin-bottom: 12px; }
.contact-info { display: flex; justify-content: center; gap: 20px; flex-wrap: wrap; font-size: 13px; color: #475569; }
.contact-info span { display: flex; align-items: center; gap: 4px; }
.section { margin-bottom: 24px; }
.section-title { font-size: 14px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; color: #6366f1; margin-bottom: 10px; padding-bottom: 6px; border-bottom: 1px solid #e2e8f0; }
.summary-text { font-size: 14px; color: #334155; line-height: 1.7; white-space: pre-wrap; }
.skills-container { display: flex; flex-wrap: wrap; gap: 6px; }
.skill-tag { display: inline-block; padding: 4px 10px; background: #eef2ff; color: #4338ca; border-radius: 4px; font-size: 12px; font-weight: 500; }
.skill-tag small { color: #6366f1; font-weight: 400; }
.exp-item { margin-bottom: 16px; padding-bottom: 16px; border-bottom: 1px solid #f1f5f9; }
.exp-item:last-child { border-bottom: none; margin-bottom: 0; padding-bottom: 0; }
.exp-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 6px; }
.exp-role { font-size: 15px; font-weight: 700; color: #0f172a; }
.exp-company { font-size: 13px; color: #475569; margin-top: 2px; }
.exp-date { font-size: 12px; color: #64748b; white-space: nowrap; font-weight: 500; }
.exp-desc { font-size: 13px; color: #334155; line-height: 1.6; white-space: pre-wrap; }
.cert-item { margin-bottom: 8px; font-size: 14px; }
.cert-item strong { color: #0f172a; }
.cert-date { font-size: 12px; color: #64748b; margin-left: 8px; }
.link-item { margin-bottom: 6px; }
.link-item a { color: #6366f1; text-decoration: none; font-size: 13px; }
@media print {
    body { padding: 0; }
    .resume { padding: 20px 30px; }
    @page { margin: 0.5in; }
}
</style>
</head>
<body>
<div class="resume">
    <div class="header">
        <h1 class="name">${this.escapeHtml(r.fullName)}</h1>
        ${r.title ? `<p class="title">${this.escapeHtml(r.title)}</p>` : ''}
        <div class="contact-info">
            ${r.email ? `<span>${this.escapeHtml(r.email)}</span>` : ''}
            ${r.phone ? `<span>${this.escapeHtml(r.phone)}</span>` : ''}
            ${r.location ? `<span>${this.escapeHtml(r.location)}</span>` : ''}
        </div>
    </div>

    ${r.summary ? `
    <div class="section">
        <h2 class="section-title">Professional Summary</h2>
        <p class="summary-text">${this.escapeHtml(r.summary)}</p>
    </div>` : ''}

    ${(r.skills && r.skills.length) ? `
    <div class="section">
        <h2 class="section-title">Skills</h2>
        <div class="skills-container">${skillsHtml}</div>
    </div>` : ''}

    ${(r.experiences && r.experiences.length) ? `
    <div class="section">
        <h2 class="section-title">Experience</h2>
        ${experiencesHtml}
    </div>` : ''}

    ${(r.certifications && r.certifications.length) ? `
    <div class="section">
        <h2 class="section-title">Certifications</h2>
        ${certsHtml}
    </div>` : ''}

    ${(r.links && r.links.length) ? `
    <div class="section">
        <h2 class="section-title">Links</h2>
        ${linksHtml}
    </div>` : ''}
</div>
</body>
</html>`;

        const printWindow = window.open('', '_blank');
        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.onload = () => {
            printWindow.print();
        };
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}
