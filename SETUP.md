# GreenIQ Dashboard - Quick Setup Guide

## Prerequisites
- Node.js 18+ installed
- npm or yarn package manager

## Installation Steps

1. **Navigate to the project directory**
   ```bash
   cd Web/greeniq
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Available Routes

### Landing Page
- **Home Page**: `http://localhost:3000/`
  - Landing page with dashboard selection

### Company Dashboard Routes
- **Main Dashboard**: `http://localhost:3000/company`
  - Overview with waste mapping, driver assignment, hotspot monitoring
  
- **Collections**: `http://localhost:3000/company/collections`
  - Track all collection activities with filtering and search
  
- **Drivers**: `http://localhost:3000/company/drivers`
  - Manage fleet drivers, view availability and performance
  
- **Routes**: `http://localhost:3000/company/routes`
  - Plan and optimize collection routes

### District Dashboard Routes
- **Main Dashboard**: `http://localhost:3000/district`
  - District overview with regional breakdown and analytics
  
- **Regions**: `http://localhost:3000/district/regions`
  - Detailed regional management and monitoring
  
- **Companies**: `http://localhost:3000/district/companies`
  - Monitor collection company performance
  
- **Reports**: `http://localhost:3000/district/reports`
  - Generate and view comprehensive reports

## Dashboard Features

### Company Dashboard (4 Pages)
✅ Main Dashboard - Real-time waste monitoring and driver assignment  
✅ Collections - Track all collection activities with status filtering  
✅ Drivers - Manage fleet drivers with availability tracking  
✅ Routes - Plan and optimize collection routes with efficiency metrics  

### District Dashboard (4 Pages)
✅ Main Dashboard - District-wide overview with analytics  
✅ Regions - Detailed regional breakdown and performance  
✅ Companies - Monitor collection company performance rankings  
✅ Reports - Generate comprehensive waste management reports  

## Dummy Data

All dashboards currently use dummy data for demonstration purposes:
- 5 waste collection points with varying fill levels
- 5 truck drivers with different statuses
- 4 regions in Kigali district
- 5 waste collection companies
- 6 months of historical trend data

## Next Steps

1. **Test the dashboards**: Navigate through both dashboards to see all features
2. **Customize styling**: Modify Tailwind classes in components as needed
3. **Prepare for backend**: Plan API endpoints for real data integration
4. **Add authentication**: Implement user login for company/district roles
5. **Mobile responsiveness**: Test on different screen sizes

## Troubleshooting

### Port already in use
If port 3000 is busy, Next.js will automatically use the next available port (3001, 3002, etc.)

### Module not found errors
Run `npm install` again to ensure all dependencies are installed

### Styling issues
Clear your browser cache or try incognito mode

## Production Build

To create a production build:
```bash
npm run build
npm start
```

## For Hult Nationals Prize Presentation

**Demo Flow Suggestion:**
1. Start at home page - explain the two-dashboard system
2. Show Company Dashboard - demonstrate waste mapping and driver assignment
3. Show District Dashboard - highlight analytics and company performance
4. Explain future integration with mobile app for households

**Key Talking Points:**
- Real-time waste monitoring reduces overflow
- Efficient driver assignment saves fuel and time
- District-level analytics enable better policy decisions
- Scalable solution for Rwanda's waste management challenges

---
Good luck with your presentation! 🌿
