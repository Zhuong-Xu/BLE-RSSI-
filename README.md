# Indoor Navigation and Crowd Analytics System

This repository is a React/TypeScript frontend prototype for an indoor mall navigation and operations dashboard.

It is related to a broader undergraduate thesis project on BLE-based indoor localization, navigation, and customer-flow analysis. The current GitHub repository should be evaluated on its own contents: it is not the complete thesis system.

## Project Overview

The current application provides two views:

- **User view**: browse shops, switch floors, select destinations, and visualize routes.
- **Admin view**: inspect a static beacon map, view beacon status and battery information, and explore traffic-analysis charts.

The current implementation uses a static mall model with floors, shops, roads, nodes, edges, and beacon records.

## Current Repository Architecture

```mermaid
flowchart TD
    App[React App]
    App --> User[UserView]
    App --> Admin[AdminView]
    User --> Mall[MALL_DATA static mall model]
    User --> Path[findPath graph search]
    Admin --> Mall
    Admin --> Charts[ECharts dashboards]
    Admin --> Simulation[Local beacon-state simulation]
```

The diagram describes the code currently present in this repository. It does not represent components that are only described in the undergraduate thesis.

## Implemented in This Repository

- React and TypeScript application structure
- Vite development and production build configuration
- Multi-floor static mall-map rendering
- Shop search and category filtering
- Destination selection and route visualization
- Weighted graph path search implemented in `src/utils/navigation.ts`
- Static beacon records with status and battery fields
- Local beacon-state simulation for dashboard interaction
- ECharts-based traffic and category visualizations

## Not Included in This Repository

The following components are not present in the current public snapshot:

- ESP32-C3 firmware or beacon firmware configuration
- Android BLE scanning client
- RSSI collection and localization algorithms
- Position fingerprint database
- Flask backend
- MySQL schema or database service
- Real device measurements or production traffic data
- Authentication, deployment configuration, or production APIs

The undergraduate thesis provides broader project context for these components, but it is not evidence that they are implemented in this repository.

## Technology Stack

- React
- TypeScript
- Vite
- ECharts
- Framer Motion
- Lucide React
- Tailwind CSS

## Results and Evidence

The current repository demonstrates an interactive frontend prototype. Its displayed beacon states and traffic values are local demo data or simulation values. They should not be presented as measured RSSI accuracy, real customer-flow results, or a deployed system benchmark.

No quantitative positioning result is claimed by this repository.

## Repository Structure

```text
.
├── src
│   ├── components
│   │   ├── AdminView.tsx
│   │   └── UserView.tsx
│   ├── data
│   │   └── mallData.ts
│   ├── utils
│   │   └── navigation.ts
│   ├── App.tsx
│   ├── index.css
│   └── main.tsx
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

## How to Run

Prerequisites:

- Node.js
- npm

```bash
npm install
npm run dev
```

To check the TypeScript project and create a production build:

```bash
npm run lint
npm run build
```

The current source does not require an API key or backend service to run this frontend prototype.

## Limitations and Future Work

- Replace static map data with a documented map-data format.
- Add verified localization and navigation modules only when their source and data can be released.
- Connect beacon status and traffic views to a documented backend API.
- Add anonymized evaluation data and metrics if publication rights and reproducibility conditions are satisfied.
- Add Android, ESP32-C3, Flask, and MySQL modules only as authentic source files, clearly separated by subsystem.
- Add screenshots only from the actual application after a clean local build.

## License

The current snapshot does not contain a repository-level license. Add one only after confirming ownership of the source code and included assets.

## Suggested Repository Name

Preferred:

`Indoor-Navigation-Analytics-System`

Alternative:

`BLE-RSSI-Indoor-Localization`

## Suggested Topics

`indoor-navigation`, `indoor-localization`, `ble`, `rssi`, `iot`, `path-planning`, `react`, `typescript`, `data-visualization`
