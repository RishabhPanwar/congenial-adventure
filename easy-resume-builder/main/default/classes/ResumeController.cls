public without sharing class ResumeController {

    @AuraEnabled(cacheable=true)
    public static ResumeWrapper getResumeBySlug(String urlSlug) {
        List<Resume__c> resumes = [
            SELECT Id, Name, Full_Name__c, Title__c, Email__c, Phone__c,
                   Location__c, Summary__c, Profile_Image_URL__c, URL_Slug__c,
                   (SELECT Id, Name, Category__c, Sort_Order__c
                    FROM Skills__r ORDER BY Sort_Order__c ASC),
                   (SELECT Id, Name, Role__c, Description__c, Start_Date__c,
                           End_Date__c, Is_Current__c, Sort_Order__c
                    FROM Experiences__r ORDER BY Sort_Order__c ASC),
                   (SELECT Id, Name, Issuing_Organization__c, Date_Achieved__c,
                           Credential_URL__c, Sort_Order__c
                    FROM Certifications__r ORDER BY Sort_Order__c ASC),
                   (SELECT Id, Name, URL__c, Icon_Name__c, Sort_Order__c
                    FROM Links__r ORDER BY Sort_Order__c ASC)
            FROM Resume__c
            WHERE URL_Slug__c = :urlSlug
            LIMIT 1
        ];

        if (resumes.isEmpty()) {
            return null;
        }

        Resume__c r = resumes[0];
        ResumeWrapper wrapper = new ResumeWrapper();
        wrapper.id = r.Id;
        wrapper.fullName = r.Full_Name__c;
        wrapper.title = r.Title__c;
        wrapper.email = r.Email__c;
        wrapper.phone = r.Phone__c;
        wrapper.location = r.Location__c;
        wrapper.summary = r.Summary__c;
        wrapper.profileImageUrl = r.Profile_Image_URL__c;
        wrapper.skills = r.Skills__r;
        wrapper.experiences = r.Experiences__r;
        wrapper.certifications = r.Certifications__r;
        wrapper.links = r.Links__r;
        return wrapper;
    }

    public class ResumeWrapper {
        @AuraEnabled public Id id;
        @AuraEnabled public String fullName;
        @AuraEnabled public String title;
        @AuraEnabled public String email;
        @AuraEnabled public String phone;
        @AuraEnabled public String location;
        @AuraEnabled public String summary;
        @AuraEnabled public String profileImageUrl;
        @AuraEnabled public List<Resume_Skill__c> skills;
        @AuraEnabled public List<Resume_Experience__c> experiences;
        @AuraEnabled public List<Resume_Certification__c> certifications;
        @AuraEnabled public List<Resume_Link__c> links;
    }
}
