# Simple frontend CI/CD

1. **Validate:** `check.yml` runs on PRs into main and main pushes. It runs application
   tests/build, a local Docker build, Gitleaks history scanning and Trivy dependencies.
   No OCIR credentials are provided to this job. Gitleaks CLI is MIT licensed;
   Trivy is Apache-2.0. No paid SAST service or custom Python tooling is used.
2. **Publish manually:** after main CI succeeds, run `build-image.yml` on main in
   GitHub Actions. It uses the existing prod environment variables and OCIR secrets.
   The Dockerfile runs tests again. Buildx's docker-container driver exports ONE
   linux/arm64 Docker archive, Trivy scans it, Docker loads it and confirms ARM64,
   then the same image is pushed. There is no second build after scanning.
3. **Promote manually:** copy the summary's complete `image@sha256:...` reference
   into `apps/frontend/base/deployment.yaml` in a GitOps branch. Open a PR,
   pass GitOps validation and review it. Merge lets Argo CD deploy automatically.
   Publishing alone does not alter GitOps or Kubernetes.

## Failure policy

Tests, compilation, Docker builds, Gitleaks findings and scanner errors fail the job.
Trivy reports all dependency findings, then a short jq expression fails on HIGH or
CRITICAL findings with a nonempty FixedVersion. Unpatched and lower-severity findings
remain visible and require review; absence of an available fix does not mean safe.
Known exploitable issues still require human assessment before release. Existing
findings are not suppressed to obtain passing CI. No exceptions are preapproved.

An exception must be a reviewed `.trivyignore.yaml` change with exact CVE, `purls`
or `paths` scope, `expired_at`, and a `statement` recording owner, reason, mitigation
and approval reference. Do not use broad wildcard exclusions or disable the scan.
Trivy enforces expiry and scope; review enforces the quality of the justification.
See https://trivy.dev/docs/latest/configuration/filtering/ for the pinned tool's format.

## ARM64 and credentials

GitHub ubuntu-24.04 is amd64. Our build stages explicitly use BUILDPLATFORM and
produce portable Java JARs/static frontend files. Runtime stages do not execute ARM
RUN commands, so no emulator is required. Loading/scanning ARM64 layers does not
execute them. Adding runtime RUN commands later would need reviewed ARM execution
support. This export method was exercised locally; the simplified workflow has not
been run on GitHub because pushing/triggering it is not authorized in this task.

Existing prod variables: OCIR_REGISTRY=phx.ocir.io, OCIR_NAMESPACE=axkouhjvgred,
OCIR_REPOSITORY=online-store/frontend. Secrets: OCIR_USERNAME and OCIR_AUTH_TOKEN.
Unique SHA/run/attempt tags avoid retry collisions; deploy only the printed digest.
Keep main protected and review the scan results before using the manual publish
button. This small workflow does not implement cross-workflow provenance enforcement.

Dependabot proposes weekly dependency, Docker and Action updates, with a small PR
limit. Automatic publication/promotion, GitHub Apps, signing, SBOM, attestations,
release automation and cluster access from CI are intentionally omitted.
