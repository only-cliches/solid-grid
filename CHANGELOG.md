# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Interactive examples explorer with basic, constraints, and event-lifecycle playgrounds (`npm run dev:examples`).
- Headless browser end-to-end QA with Agent Browser (`npm run qa:e2e`).
- GitHub Pages deployment workflow for the landing site.

### Changed

- **Breaking:** renamed the package, repository, Pages site, bundles, CSS namespace, and data attributes from `solid-grid` to `solid-snap`.
- Preserve unsnapped coordinates on an axis that does not move during snapped drag or resize interactions.
- Avoid emitting `onChange` for pointer interactions that leave an item at its original rectangle.
- Improve small-screen demo card legibility.
- Correct diagonal resize cursors for every corner handle.

### Fixed

- Remove invalid `aria-selected` output from grid item groups and improve demo text contrast.

## [0.1.0] - 2026-08-18

### Added

- Initial SolidJS constrained 2D grid layout library.
- Controlled grid and grid-item components with drag, resize, snapping, collision blocking, keyboard movement, and item constraints.
- DOM-free core helpers for geometry, bounds, collisions, validation, snapping, and layout conversion.
- Interactive basic demo and landing page playground.

[Unreleased]: https://github.com/only-cliches/solid-snap/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/only-cliches/solid-snap/releases/tag/v0.1.0
