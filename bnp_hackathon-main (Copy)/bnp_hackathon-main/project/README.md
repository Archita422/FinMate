# FINMATE - Smart Investment Advisory

A comprehensive financial advisory web application that helps users understand their spending patterns, provides personalized investment recommendations, and offers risk-based portfolio allocation.

## Features

### 🔐 User Authentication
- Secure login/signup with Supabase
- User profile management
- Session management

### 📊 Transaction Management
- CSV/XLSX file upload for transaction history
- Automatic transaction categorization using AI/ML
- Manual category correction
- Transaction history visualization

### 🎯 Risk Assessment
- Comprehensive risk appetite questionnaire
- Dynamic risk scoring algorithm
- Risk profile classification (Conservative/Moderate/Aggressive)
- Personalized portfolio recommendations

### 💰 Advisory Services
- Spending analysis and categorization
- Savings potential calculation
- Interactive spending adjustment sliders
- 12-month savings projections
- Exportable advisory reports

### 📈 Investment Recommendations
- Risk-based portfolio allocation
- Investment product suggestions (FD/RD, Debt Funds, Index Funds, Equity SIP, Smallcases, Crypto)
- Portfolio visualization with pie charts
- Risk-return analysis

### 📚 Knowledge Center
- Educational content about investment products
- Investment calculators
- Financial literacy resources

## Technical Architecture

### Frontend
- **React 18** with TypeScript
- **Vite** for build tooling
- **Tailwind CSS** for styling
- **Lucide React** for icons
- **Context API** for state management

### Backend
- **Supabase** for backend-as-a-service
- **PostgreSQL** database
- **Row Level Security (RLS)** for data protection
- **RESTful APIs** for data operations

### Database Schema
- `profiles` - User profile information
- `transactions` - Financial transaction records
- `risk_profiles` - User risk assessment data
- `advisory_adjustments` - User spending preferences

## Risk Scoring Algorithm

The application uses a comprehensive risk scoring system based on:

1. **Age** (0-20 points)
2. **Monthly Income** (0-20 points)
3. **Number of Dependents** (0-20 points)
4. **EMI Burden Ratio** (0-15 points)
5. **Employment Type** (-5 to +10 points)
6. **Emergency Fund** (-10 to +15 points)
7. **Investment Horizon** (-5 to +15 points)
8. **Growth Preference** (-10 to +20 points)

**Risk Bands:**
- Conservative: 0-35 points
- Moderate: 36-65 points
- Aggressive: 66-100 points

## Portfolio Allocation

### Conservative (0-35 points)
- FD/RD: 40%
- Debt Funds: 30%
- Index Funds: 20%
- Equity SIP: 10%
- Smallcases: 0%
- Crypto: 0%

### Moderate (36-65 points)
- FD/RD: 20%
- Debt Funds: 20%
- Index Funds: 30%
- Equity SIP: 20%
- Smallcases: 10%
- Crypto: 0%

### Aggressive (66-100 points)
- FD/RD: 10%
- Debt Funds: 10%
- Index Funds: 25%
- Equity SIP: 30%
- Smallcases: 20%
- Crypto: 5%

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- Supabase account

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd project
```

2. Install dependencies:
```bash
npm install
```

3. Set up Supabase:
   - Create a new Supabase project
   - Run the migration file: `supabase/migrations/20251011071903_create_finmate_schema.sql`
   - Get your project URL and anon key

4. Configure environment variables:
```bash
# Create .env.local file
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

5. Start the development server:
```bash
npm run dev
```

### Database Setup

The application requires the following database tables:

1. **profiles** - User profiles linked to auth.users
2. **transactions** - Financial transaction records
3. **risk_profiles** - User risk assessment data
4. **advisory_adjustments** - User spending preferences

Run the migration file to set up the database schema with proper RLS policies.

## Usage

### For New Users
1. Sign up with email and password
2. Complete the risk appetite assessment
3. Upload transaction data (CSV/XLSX)
4. Review personalized recommendations
5. Adjust spending preferences
6. Export advisory reports

### For Existing Users
1. Log in to your account
2. Update risk profile if needed
3. Upload new transaction data
4. Review updated recommendations
5. Adjust spending preferences
6. Export updated reports

## Key Components

### Risk Profile Context
- Manages risk profile state
- Handles risk scoring calculations
- Provides portfolio allocation recommendations
- Manages profile updates

### Risk Appetite Form
- Comprehensive questionnaire
- Real-time risk score calculation
- Portfolio preview
- Form validation

### Advisory Report
- Spending analysis
- Savings potential calculation
- Interactive adjustment sliders
- 12-month projections
- Export functionality

## Security Features

- Row Level Security (RLS) on all database tables
- User authentication required for all operations
- Data isolation between users
- Secure API endpoints

## Future Enhancements

- [ ] Advanced ML models for transaction categorization
- [ ] Real-time market data integration
- [ ] Goal-based investment planning
- [ ] Social features and community
- [ ] Mobile application
- [ ] Advanced analytics and insights
- [ ] Integration with banking APIs
- [ ] Automated investment execution

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
