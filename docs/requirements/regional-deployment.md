# Feature: Regional deployment for Vietnam and South Korea

## Goal
Reduce latency for authenticated Our Universe workflows without raising hosting cost or moving user data.

## Definition of Done
- [x] Version the single Singapore (`sin1`) Vercel Functions region while keeping the current production URL and Supabase project.
- [x] Document how to compare the same workflows in Vietnam and South Korea, verify Function placement independently of the CDN PoP, and stage, promote, or roll back the deployment.
- [x] Keep the region change independent of database migrations and shared caching for authenticated content.

## Release acceptance
The implementation checklist does not certify a production release. Follow the [deployment runbook](../deployment.md#regional-release-for-vietnam-and-south-korea) and record authenticated before/after results from both countries, authorization smoke tests, and CI status before assigning the production domain. Do not mask missing regional measurements with a public-route probe.

## Constraints
- Keep Vercel Hobby, the existing Supabase project, Node.js, Auth, RLS, and private media.
- Start from current `main` and deliver through a PR targeting `main`.

## Out of scope
- Database pushes, the one-time couple data wipe, database migration to another region, paid infrastructure, and application changes without latency evidence.
