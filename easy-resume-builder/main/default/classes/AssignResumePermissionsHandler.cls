public without sharing class AssignResumePermissionsHandler {

    @future
    public static void assignPermissions(Set<Id> userIds) {
        List<User> users = [
            SELECT Id, Profile.Name FROM User
            WHERE Id IN :userIds
            AND Profile.Name = 'Customer Community Login User'
        ];

        if (users.isEmpty()) return;

        List<PermissionSet> psList = [
            SELECT Id FROM PermissionSet
            WHERE Name = 'EasyResumeBuilder_Community' LIMIT 1
        ];
        if (psList.isEmpty()) return;

        Id psId = psList[0].Id;
        Set<Id> alreadyAssigned = new Set<Id>();
        for (PermissionSetAssignment psa : [
            SELECT AssigneeId FROM PermissionSetAssignment
            WHERE PermissionSetId = :psId AND AssigneeId IN :userIds
        ]) {
            alreadyAssigned.add(psa.AssigneeId);
        }

        List<PermissionSetAssignment> assignments = new List<PermissionSetAssignment>();
        for (User u : users) {
            if (!alreadyAssigned.contains(u.Id)) {
                assignments.add(new PermissionSetAssignment(
                    AssigneeId = u.Id,
                    PermissionSetId = psId
                ));
            }
        }

        if (!assignments.isEmpty()) {
            insert assignments;
        }
    }
}
