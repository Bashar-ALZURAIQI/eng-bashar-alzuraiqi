# Project rules

- Use `.public-container` for current and future public page sections, page headings and footer content. Its 83rem maximum includes responsive horizontal padding. Keep narrower reading widths inside it where appropriate. Preserve the dedicated cinematic hero and navbar layouts.
- Keep localized page copy in content modules. Maintain ordered achievement categories by stable ID. Reassign or explicitly remove all linked credentials and photos before deleting a category. Keep generic photos labeled as demonstrations.
- Contact opens a visitor-controlled email draft. Never claim delivery or persist form values. Keep destinations centralized in the profile.

- Keep this portfolio independent. Never access, modify or reuse the old eng.BZ repository or database.
- Preserve branding, logo, layouts, responsive behavior, motion, transitions, cursor and portrait effects, all three themes and English, Arabic RTL and Turkish.
- Use only owner-approved personal facts, credentials and results.
- Keep the public Supabase client sessionless. Only use project `gtoehzylwcnarxfrozfp` after checking the personal account and organization. Keep public signups and anonymous sign-ins disabled.
- Phase 08 permits only owner authentication, recovery, MFA and security settings. Never log or capture passwords, recovery links, tokens, TOTP secrets or codes. Require server-verified owner identity and aal2 before privileged operations. No dashboard, content management, inline editing or deployment.
- Use npm ci with the lockfile. Run typecheck, lint and build via npm scripts and verify local startup. Report failures accurately.
- Keep commits small and focused. Keep secrets and local files out of Git.

## Form validation (Phase 09.2.1 onward)

- Use src/forms/FieldLabel and useValidation for controlled editors, or useFormFields for native forms. Set noValidate and check before any request, upload or confirmation. Use required plus a red marker only for mandatory fields and identify optional fields.
- Pair each control with props(key) and note(key). Validate all fields together, localize errors in EN/AR/TR, focus and scroll the first visible error clear of sticky headers, and update errors as values change. Use translations(), language-specific keys and count() for tabbed fields. Empty optional groups may stay empty.
- Retain draft values and file previews on errors. Never persist, log or capture credentials or contact values. Keep generic authentication responses and server authorization. Confirm success only after a verified write.
- Use linkIssue for public project URLs. Keep stable IDs independent of slugs. Preserve intentional slug edits. Enforce uniqueness before media upload and at the database boundary.

## Achievement categories (Phase 09.4)

- Use the existing achievement_categories table and owner client. Keep ID and slug stable, reserve All, and validate each manual translation. Keep optional singular labels independent.
- Use the gallery flag for record type. Do not rely on a fixed category ID or icon. Include hidden rows when checking references. Move only the kind FK after confirmation. Never cascade from a category to credentials, photos, images or documents.
- Keep empty categories available in administration and filter them out of public navigation. Use position then ID for ordering.

## Photo gallery (Phase 09.5)

- Keep gallery=true entries separate from certificates. One entry is one card. Store the cover first, with its matching parent image, and preserve ordered captions and alternative text. Keep names paired with roles.
- Use write_gallery for atomic edits and deletes. Require owner MFA, current snapshots and explicit public upload approval. Visibility is independent of Storage access. Do not publish sensitive material or remove previously stored objects on replacement or deletion.

## Background (Phase 09.6)

- Keep section and ID stable. Display legacy experience activities under leadership without rewriting their classification. Keep journey outside the editor.
- Preserve original period strings until dates are edited. Use the shared period formatter and manual translations. Never infer missing date precision.
- Use write_background with the original snapshot, normal owner MFA and explicit approval for public logos. Keep old files on replacement and deletion.
