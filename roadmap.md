# RU’YA AMMAN foundation
## Current continuation
- [ ] Recheck saved camera attendance confirmation and duplicate prevention
- [ ] Secure opt-in GPS tracking during checked-in periods only
- [ ] Live company map, stale-location indicators and geofence alerts
- [ ] Verify tracking and attendance through the signed-in UI

- [x] Cloud schema, tenant permissions and clearly identified sample records
- [x] Arabic RTL dashboard and interactive operations map
- [x] Authentication and tenant account setup
- [x] Private user profiles and automatic profile creation
- [x] Employee management and zone assignment
- [x] City, zone, fleet and facility foundation views
- [x] Mobile attendance location/camera verification foundation
- [x] Verify core flows and document later phases

## Verification
- Employee creation, update, company city/zone creation and assignment persisted and read back through a signed-in temporary test account.
- Sample dashboard map loaded tiles without browser errors; mobile width stayed within the viewport.
- Domain and routing tests passed. Attendance submission persisted; confirmation refresh was corrected after inspection. The final confirmation change and physical-device camera/GPS behaviour remain unverified after the temporary session expired.

## Later delivery phases (not part of the first foundation)
- Geographic manager permissions, granular permission editor, shifts and schedule enforcement
- GPS ingestion, real-time subscriptions, polygon/route geofencing and movement playback
- Weighbridge workflow, fleet trips, maintenance and fuel records
- Leave, payroll, equipment, incident management, financial reports and integrations
- Native background tracking and identity/liveness verification