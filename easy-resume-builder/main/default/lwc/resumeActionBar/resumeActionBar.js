import { LightningElement } from 'lwc';

export default class ResumeActionBar extends LightningElement {
    handleDownload() {
        this.dispatchEvent(new CustomEvent('downloadpdf'));
    }
}
