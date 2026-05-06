import { LightningElement, api } from 'lwc';

export default class ResumeSkills extends LightningElement {
    @api skills = [];

    get groupedSkills() {
        if (!this.skills || this.skills.length === 0) {
            return [];
        }
        const groups = {};
        this.skills.forEach(skill => {
            const cat = skill.Category__c || 'General';
            if (!groups[cat]) {
                groups[cat] = [];
            }
            groups[cat].push(skill);
        });
        return Object.keys(groups).map(category => ({
            category,
            items: groups[category]
        }));
    }
}
