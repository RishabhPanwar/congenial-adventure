public without sharing class ResumeController {

    @AuraEnabled(cacheable=true)
    public static ResumeWrapper getResumeBySlug(String urlSlug) {
        List<Resume__c> resumes = [
            SELECT Id, Name, Full_Name__c, Title__c, Email__c, Phone__c,
                   Location__c, Summary__c, Profile_Image_URL__c, URL_Slug__c, Is_Public__c,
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
        // If resume is not public, only the owner can view it
        if (!r.Is_Public__c && (Auth.CommunitiesUtil.isGuestUser() || r.User__c != UserInfo.getUserId())) {
            return null;
        }

        return buildWrapper(r);
    }

    @AuraEnabled
    public static ResumeWrapper getMyResume() {
        Id currentUserId = UserInfo.getUserId();
        List<Resume__c> resumes = [
            SELECT Id, Name, Full_Name__c, Title__c, Email__c, Phone__c,
                   Location__c, Summary__c, Profile_Image_URL__c, URL_Slug__c, Is_Public__c,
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
            WHERE User__c = :currentUserId
            LIMIT 1
        ];

        if (resumes.isEmpty()) {
            return null;
        }

        return buildWrapper(resumes[0]);
    }

    @AuraEnabled
    public static Boolean togglePublicAccess(Id resumeId, Boolean isPublic) {
        Resume__c resume = [SELECT Id, User__c FROM Resume__c WHERE Id = :resumeId LIMIT 1];
        if (resume.User__c != UserInfo.getUserId()) {
            throw new AuraHandledException('You do not have permission to modify this resume.');
        }
        resume.Is_Public__c = isPublic;
        update resume;
        return isPublic;
    }

    @AuraEnabled
    public static String saveResume(String resumeJson) {
        ResumeFormData formData = (ResumeFormData) JSON.deserialize(resumeJson, ResumeFormData.class);
        Id currentUserId = UserInfo.getUserId();

        List<Resume__c> existing = [SELECT Id, URL_Slug__c FROM Resume__c WHERE User__c = :currentUserId LIMIT 1];
        Resume__c resume;
        Boolean isUpdate = !existing.isEmpty();

        if (isUpdate) {
            resume = existing[0];
        } else {
            resume = new Resume__c();
            resume.User__c = currentUserId;
            resume.URL_Slug__c = generateSlug(formData.fullName);
        }

        resume.Full_Name__c = formData.fullName;
        resume.Title__c = formData.title;
        resume.Email__c = formData.email;
        resume.Phone__c = formData.phone;
        resume.Location__c = formData.location;
        resume.Summary__c = formData.summary;
        resume.Name = formData.fullName + ' Resume';

        if (isUpdate) {
            update resume;
            delete [SELECT Id FROM Resume_Skill__c WHERE Resume__c = :resume.Id];
            delete [SELECT Id FROM Resume_Experience__c WHERE Resume__c = :resume.Id];
            delete [SELECT Id FROM Resume_Certification__c WHERE Resume__c = :resume.Id];
            delete [SELECT Id FROM Resume_Link__c WHERE Resume__c = :resume.Id];
        } else {
            insert resume;
        }

        if (formData.skills != null && !formData.skills.isEmpty()) {
            List<Resume_Skill__c> skills = new List<Resume_Skill__c>();
            Integer order = 1;
            for (SkillData sd : formData.skills) {
                skills.add(new Resume_Skill__c(
                    Name = sd.name,
                    Category__c = sd.category,
                    Resume__c = resume.Id,
                    Sort_Order__c = order++
                ));
            }
            insert skills;
        }

        if (formData.experiences != null && !formData.experiences.isEmpty()) {
            List<Resume_Experience__c> exps = new List<Resume_Experience__c>();
            Integer order = 1;
            for (ExperienceData ed : formData.experiences) {
                exps.add(new Resume_Experience__c(
                    Name = ed.company,
                    Role__c = ed.role,
                    Description__c = ed.description,
                    Start_Date__c = ed.startDate,
                    End_Date__c = ed.endDate,
                    Is_Current__c = ed.isCurrent,
                    Resume__c = resume.Id,
                    Sort_Order__c = order++
                ));
            }
            insert exps;
        }

        if (formData.certifications != null && !formData.certifications.isEmpty()) {
            List<Resume_Certification__c> certs = new List<Resume_Certification__c>();
            Integer order = 1;
            for (CertificationData cd : formData.certifications) {
                certs.add(new Resume_Certification__c(
                    Name = cd.name,
                    Issuing_Organization__c = cd.issuingOrg,
                    Date_Achieved__c = cd.dateAchieved,
                    Credential_URL__c = cd.credentialUrl,
                    Resume__c = resume.Id,
                    Sort_Order__c = order++
                ));
            }
            insert certs;
        }

        if (formData.links != null && !formData.links.isEmpty()) {
            List<Resume_Link__c> links = new List<Resume_Link__c>();
            Integer order = 1;
            for (LinkData ld : formData.links) {
                links.add(new Resume_Link__c(
                    Name = ld.label,
                    URL__c = ld.url,
                    Icon_Name__c = ld.iconName,
                    Resume__c = resume.Id,
                    Sort_Order__c = order++
                ));
            }
            insert links;
        }

        return resume.URL_Slug__c;
    }

    @AuraEnabled(cacheable=true)
    public static Boolean isAuthenticated() {
        return !Auth.CommunitiesUtil.isGuestUser();
    }

    @AuraEnabled
    public static UserProfileWrapper getUserProfile() {
        Id userId = UserInfo.getUserId();
        User u = [SELECT Id, FirstName, LastName, Email, Username, Phone, SmallPhotoUrl
                  FROM User WHERE Id = :userId LIMIT 1];
        UserProfileWrapper profile = new UserProfileWrapper();
        profile.userId = u.Id;
        profile.firstName = u.FirstName;
        profile.lastName = u.LastName;
        profile.email = u.Email;
        profile.username = u.Username;
        profile.phone = u.Phone;
        profile.photoUrl = u.SmallPhotoUrl;
        return profile;
    }

    @AuraEnabled
    public static UserProfileWrapper updateUserProfile(String firstName, String lastName, String phone) {
        Id userId = UserInfo.getUserId();
        User u = new User(Id = userId);
        u.FirstName = firstName;
        u.LastName = lastName;
        u.Phone = phone;
        update u;
        return getUserProfile();
    }

    private static String generateSlug(String fullName) {
        String slug = fullName.toLowerCase().replaceAll('[^a-z0-9\\s]', '').replaceAll('\\s+', '-');
        String baseSlug = slug;
        Integer counter = 1;
        while (![SELECT Id FROM Resume__c WHERE URL_Slug__c = :slug LIMIT 1].isEmpty()) {
            slug = baseSlug + '-' + counter;
            counter++;
        }
        return slug;
    }

    private static ResumeWrapper buildWrapper(Resume__c r) {
        ResumeWrapper wrapper = new ResumeWrapper();
        wrapper.id = r.Id;
        wrapper.fullName = r.Full_Name__c;
        wrapper.title = r.Title__c;
        wrapper.email = r.Email__c;
        wrapper.phone = r.Phone__c;
        wrapper.location = r.Location__c;
        wrapper.summary = r.Summary__c;
        wrapper.profileImageUrl = r.Profile_Image_URL__c;
        wrapper.urlSlug = r.URL_Slug__c;
        wrapper.isPublic = r.Is_Public__c;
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
        @AuraEnabled public String urlSlug;
        @AuraEnabled public Boolean isPublic;
        @AuraEnabled public List<Resume_Skill__c> skills;
        @AuraEnabled public List<Resume_Experience__c> experiences;
        @AuraEnabled public List<Resume_Certification__c> certifications;
        @AuraEnabled public List<Resume_Link__c> links;
    }

    public class ResumeFormData {
        public String fullName;
        public String title;
        public String email;
        public String phone;
        public String location;
        public String summary;
        public List<SkillData> skills;
        public List<ExperienceData> experiences;
        public List<CertificationData> certifications;
        public List<LinkData> links;
    }

    public class SkillData {
        public String name;
        public String category;
    }

    public class ExperienceData {
        public String company;
        public String role;
        public String description;
        public Date startDate;
        public Date endDate;
        public Boolean isCurrent;
    }

    public class CertificationData {
        public String name;
        public String issuingOrg;
        public Date dateAchieved;
        public String credentialUrl;
    }

    public class LinkData {
        public String label;
        public String url;
        public String iconName;
    }

    public class UserProfileWrapper {
        @AuraEnabled public Id userId;
        @AuraEnabled public String firstName;
        @AuraEnabled public String lastName;
        @AuraEnabled public String email;
        @AuraEnabled public String username;
        @AuraEnabled public String phone;
        @AuraEnabled public String photoUrl;
    }
}
