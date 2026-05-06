import { LightningElement, api } from 'lwc';

export default class ResumeUserDetails extends LightningElement {
    @api fullName;
    @api title;
    @api email;
    @api phone;
    @api location;
    @api profileImageUrl;
}
