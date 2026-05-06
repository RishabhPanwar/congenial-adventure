import { LightningElement, api } from 'lwc';

export default class ResumeAccordionSection extends LightningElement {
    @api sectionTitle = '';
    _isOpen = false;

    @api
    get isOpen() {
        return this._isOpen;
    }
    set isOpen(value) {
        this._isOpen = value !== undefined && value !== false;
    }

    get chevronIcon() {
        return this._isOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get isOpenString() {
        return this._isOpen ? 'true' : 'false';
    }

    toggleSection() {
        this._isOpen = !this._isOpen;
    }
}
