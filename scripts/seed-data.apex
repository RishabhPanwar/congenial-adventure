SObject resume = Schema.getGlobalDescribe().get('Resume__c').newSObject();
resume.put('Name', 'Rishabh Panwar Resume');
resume.put('URL_Slug__c', 'rishabh-resume');
resume.put('Full_Name__c', 'Rishabh Panwar');
resume.put('Title__c', 'Senior Salesforce Developer');
resume.put('Email__c', 'rishabh.panwar@example.com');
resume.put('Phone__c', '+91-9876543210');
resume.put('Location__c', 'India');
resume.put('Summary__c', 'Experienced Salesforce Developer and Architect with expertise in Lightning Web Components, Apex, Experience Cloud, and platform integrations. Passionate about building scalable solutions on the Salesforce platform.');
insert resume;

Schema.SObjectType skillType = Schema.getGlobalDescribe().get('Resume_Skill__c');
List<SObject> skills = new List<SObject>();
List<String> skillNames = new List<String>{'Apex','LWC','Experience Cloud','Flows','SOQL/SOSL','JavaScript','HTML/CSS','REST/SOAP APIs','MuleSoft'};
List<String> skillCats = new List<String>{'Salesforce','Salesforce','Salesforce','Salesforce','Salesforce','Programming','Programming','Integration','Integration'};
for (Integer i = 0; i < skillNames.size(); i++) {
    SObject s = skillType.newSObject();
    s.put('Name', skillNames[i]);
    s.put('Category__c', skillCats[i]);
    s.put('Resume__c', resume.Id);
    s.put('Sort_Order__c', i + 1);
    skills.add(s);
}
insert skills;

Schema.SObjectType expType = Schema.getGlobalDescribe().get('Resume_Experience__c');
List<SObject> experiences = new List<SObject>();
SObject exp1 = expType.newSObject();
exp1.put('Name', 'Salesforce');
exp1.put('Role__c', 'Senior Developer');
exp1.put('Description__c', 'Building and maintaining Experience Cloud sites, custom LWC components, and platform integrations.');
exp1.put('Start_Date__c', Date.newInstance(2022, 1, 1));
exp1.put('Is_Current__c', true);
exp1.put('Resume__c', resume.Id);
exp1.put('Sort_Order__c', 1);
experiences.add(exp1);

SObject exp2 = expType.newSObject();
exp2.put('Name', 'Acme Corp');
exp2.put('Role__c', 'Salesforce Developer');
exp2.put('Description__c', 'Developed custom Apex triggers, batch jobs, and Lightning components for sales automation.');
exp2.put('Start_Date__c', Date.newInstance(2019, 6, 1));
exp2.put('End_Date__c', Date.newInstance(2021, 12, 31));
exp2.put('Is_Current__c', false);
exp2.put('Resume__c', resume.Id);
exp2.put('Sort_Order__c', 2);
experiences.add(exp2);
insert experiences;

Schema.SObjectType certType = Schema.getGlobalDescribe().get('Resume_Certification__c');
List<SObject> certs = new List<SObject>();
SObject cert1 = certType.newSObject();
cert1.put('Name', 'Salesforce Platform Developer I');
cert1.put('Issuing_Organization__c', 'Salesforce');
cert1.put('Date_Achieved__c', Date.newInstance(2020, 3, 15));
cert1.put('Resume__c', resume.Id);
cert1.put('Sort_Order__c', 1);
certs.add(cert1);

SObject cert2 = certType.newSObject();
cert2.put('Name', 'Salesforce Platform Developer II');
cert2.put('Issuing_Organization__c', 'Salesforce');
cert2.put('Date_Achieved__c', Date.newInstance(2021, 8, 20));
cert2.put('Resume__c', resume.Id);
cert2.put('Sort_Order__c', 2);
certs.add(cert2);
insert certs;

Schema.SObjectType linkType = Schema.getGlobalDescribe().get('Resume_Link__c');
List<SObject> links = new List<SObject>();
SObject link1 = linkType.newSObject();
link1.put('Name', 'LinkedIn');
link1.put('URL__c', 'https://linkedin.com/in/rishabhpanwar');
link1.put('Icon_Name__c', 'utility:socialshare');
link1.put('Resume__c', resume.Id);
link1.put('Sort_Order__c', 1);
links.add(link1);

SObject link2 = linkType.newSObject();
link2.put('Name', 'GitHub');
link2.put('URL__c', 'https://github.com/rishabhpanwar');
link2.put('Icon_Name__c', 'utility:code');
link2.put('Resume__c', resume.Id);
link2.put('Sort_Order__c', 2);
links.add(link2);

SObject link3 = linkType.newSObject();
link3.put('Name', 'Trailhead');
link3.put('URL__c', 'https://trailblazer.me/id/rishabhpanwar');
link3.put('Icon_Name__c', 'utility:trail');
link3.put('Resume__c', resume.Id);
link3.put('Sort_Order__c', 3);
links.add(link3);
insert links;

System.debug('SUCCESS: Resume created with Id: ' + resume.Id);
