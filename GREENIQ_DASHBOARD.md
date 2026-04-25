# GreenIQ Waste Logistics Dashboard

## Overview
GreenIQ is a comprehensive waste management system designed for the Hult Nationals Prize in Rwanda. This Next.js web application provides two specialized dashboards for efficient waste collection and monitoring.

## Dashboards

### 1. Company Dashboard (`/company`)
**Target Users:** Waste Collection Company CEOs and Managers

**Features:**
- **Real-time Waste Monitoring**: View waste levels across allocated regions
- **Interactive Waste Map**: Visual representation of collection points with color-coded fill levels
- **Hotspot Identification**: Quickly identify areas with critical waste accumulation
- **Driver Assignment**: Assign collection tasks to available truck drivers
- **Route Planning**: Optimize collection routes based on waste levels
- **Performance Metrics**: Track total waste collected, active trucks, and pending collections

**Key Components:**
- Waste collection map with real-time status indicators
- Hotspot list with priority levels
- Driver management and task assignment interface
- Statistics cards showing key metrics

### 2. District Dashboard (`/district`)
**Target Users:** District Administrators and Heads

**Features:**
- **District-Wide Overview**: Monitor waste management across all regions
- **Regional Breakdown**: Pie chart visualization of waste distribution
- **Waste Trends**: Historical data showing collection patterns over time
- **Company Performance**: Track and compare collection company efficiency
- **Problem Area Identification**: Highlight regions requiring attention
- **Collection Rate Monitoring**: Track overall district collection efficiency

**Key Components:**
- District-wide waste map
- Regional breakdown with percentage distribution
- Waste collection trends chart
- Company performance rankings
- Comprehensive analytics

## Technology Stack
- **Framework:** Next.js 16.2.4
- **Language:** TypeScript
- **Styling:** Tailwind CSS 4
- **UI:** React 19.2.4

## Getting Started

### Installation
```bash
cd Web/greeniq
npm install
```

### Development
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

### Build
```bash
npm run build
npm start
```

## Project Structure
```
Web/greeniq/
├── app/
│   ├── page.tsx              # Landing page with dashboard selection
│   ├── company/
│   │   ├── page.tsx          # Company dashboard (main)
│   │   ├── collections/
│   │   │   └── page.tsx      # Collections management
│   │   ├── drivers/
│   │   │   └── page.tsx      # Driver management
│   │   └── routes/
│   │       └── page.tsx      # Route planning
│   └── district/
│       ├── page.tsx          # District dashboard (main)
│       ├── regions/
│       │   └── page.tsx      # Regional management
│       ├── companies/
│       │   └── page.tsx      # Company oversight
│       └── reports/
│           └── page.tsx      # Reports & analytics
├── components/
│   ├── Sidebar.tsx           # Navigation sidebar
│   ├── StatsCard.tsx         # Reusable statistics card
│   ├── WasteMap.tsx          # Company waste collection map
│   ├── WasteHotspots.tsx     # Hotspot list component
│   ├── DriverAssignment.tsx  # Driver task assignment
│   ├── DistrictMap.tsx       # District overview map
│   ├── RegionalBreakdown.tsx # Regional waste distribution
│   ├── WasteTrends.tsx       # Historical trends chart
│   └── CompanyPerformance.tsx # Company rankings
└── ...
```

## Data Structure (Dummy Data)

### Waste Points
```typescript
{
  id: number,
  name: string,
  lat: number,
  lng: number,
  level: number,      // 0-100 fill percentage
  status: 'critical' | 'high' | 'medium' | 'low'
}
```

### Drivers
```typescript
{
  id: number,
  name: string,
  truck: string,
  status: 'available' | 'on-route' | 'maintenance',
  currentLoad: string
}
```

### Regions
```typescript
{
  name: string,
  waste: number,      // in tons
  percentage: number,
  change: string,
  status: 'good' | 'warning' | 'critical'
}
```

## Color Coding System

### Waste Fill Levels
- 🔴 **Critical (80%+)**: Red - Requires immediate attention
- 🟠 **High (60-79%)**: Orange - High priority
- 🟡 **Medium (40-59%)**: Yellow - Normal monitoring
- 🟢 **Low (0-39%)**: Green - Good status

## Future Enhancements
- Backend API integration
- Real-time data updates via WebSocket
- Mobile household dashboard
- GPS tracking for trucks
- Automated route optimization
- Push notifications for critical waste levels
- Historical data analytics
- Export reports functionality

## Notes
- All data is currently dummy/mock data for demonstration
- Backend integration will be implemented in the next phase
- Mobile app integration planned for household waste tracking
- Map visualization is simplified; real implementation will use Google Maps or Mapbox

## Contact
For questions about this project, please contact the GreenIQ team.

---
**Built for Hult Nationals Prize - Rwanda**
