global class ResumeSelfRegHandler implements Auth.ConfigurableSelfRegHandler {

    global Id createUser(Id accountId, Id profileId, Map<SObjectField, String> registrationAttributes, String password) {
        String firstName = registrationAttributes.get(Schema.User.FirstName);
        String lastName = registrationAttributes.get(Schema.User.LastName);
        String email = registrationAttributes.get(Schema.User.Email);

        RecordType personAcctRT = [SELECT Id FROM RecordType WHERE SObjectType = 'Account' AND DeveloperName = 'PersonAccount' LIMIT 1];

        Account personAccount = new Account();
        personAccount.RecordTypeId = personAcctRT.Id;
        personAccount.FirstName = firstName;
        personAccount.LastName = lastName;
        personAccount.PersonEmail = email;
        insert personAccount;

        personAccount = [SELECT Id, PersonContactId FROM Account WHERE Id = :personAccount.Id];

        User u = new User();
        u.FirstName = firstName;
        u.LastName = lastName;
        u.Email = email;
        u.Username = email + '.myresume';
        u.CommunityNickname = firstName + lastName + String.valueOf(Math.round(Math.random() * 1000));
        u.ProfileId = profileId;
        u.ContactId = personAccount.PersonContactId;
        u.Alias = (firstName != null && firstName.length() > 0 ? firstName.substring(0, 1) : '') + (lastName != null && lastName.length() >= 4 ? lastName.substring(0, 4) : lastName);
        u.EmailEncodingKey = 'UTF-8';
        u.LanguageLocaleKey = 'en_US';
        u.LocaleSidKey = 'en_US';
        u.TimeZoneSidKey = 'America/Los_Angeles';

        if (password != null) {
            Site.validatePassword(u, password, password);
        }

        insert u;

        if (password != null) {
            System.setPassword(u.Id, password);
        }

        return u.Id;
    }
}
