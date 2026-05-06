trigger AssignResumePermissions on User (after insert) {
    AssignResumePermissionsHandler.assignPermissions(Trigger.newMap.keySet());
}
