global without sharing class ResumeSelfRegHandler implements Auth.ConfigurableSelfRegHandler {

    public class RegException extends Exception {}

    global Id createUser(Id accountId, Id profileId, Map<SObjectField, String> registrationAttributes, String password) {
        String firstName;
        String lastName;
        String email;

        for (SObjectField field : registrationAttributes.keySet()) {
            String fieldName = field.getDescribe().getName();
            String val = registrationAttributes.get(field);
            if (fieldName == 'FirstName') firstName = val;
            else if (fieldName == 'LastName') lastName = val;
            else if (fieldName == 'Email') email = val;
        }

        if (String.isBlank(lastName)) {
            throw new RegException('Last name is required.');
        }
        if (String.isBlank(email)) {
            throw new RegException('Email is required.');
        }

        Id parentAccountId = accountId;
        if (parentAccountId == null) {
            List<Account> accts = [SELECT Id FROM Account WHERE Name = 'MyResume Community Users' LIMIT 1];
            if (!accts.isEmpty()) {
                parentAccountId = accts[0].Id;
            } else {
                Account a = new Account(Name = 'MyResume Community Users');
                insert a;
                parentAccountId = a.Id;
            }
        }

        Contact c = new Contact();
        c.FirstName = firstName;
        c.LastName = lastName;
        c.Email = email;
        c.AccountId = parentAccountId;
        insert c;

        String alias = '';
        if (String.isNotBlank(firstName)) {
            alias += firstName.substring(0, Math.min(1, firstName.length()));
        }
        alias += lastName.substring(0, Math.min(7, lastName.length()));

        String nickname = (String.isNotBlank(firstName) ? firstName : '') + lastName;
        if (nickname.length() > 30) {
            nickname = nickname.substring(0, 30);
        }
        nickname += String.valueOf(Math.round(Math.random() * 9999));

        User u = new User();
        u.FirstName = firstName;
        u.LastName = lastName;
        u.Email = email;
        u.Username = email + '.myresume';
        u.CommunityNickname = nickname;
        u.ProfileId = profileId;
        u.ContactId = c.Id;
        u.Alias = alias;
        u.EmailEncodingKey = 'UTF-8';
        u.LanguageLocaleKey = 'en_US';
        u.LocaleSidKey = 'en_US';
        u.TimeZoneSidKey = 'America/Los_Angeles';

        if (String.isNotBlank(password)) {
            Site.validatePassword(u, password, password);
        }

        insert u;

        if (String.isNotBlank(password)) {
            System.setPassword(u.Id, password);
        }

        return u.Id;
    }
}
