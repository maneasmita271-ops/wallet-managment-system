import { NavLink } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import QueryStatsRoundedIcon from '@mui/icons-material/QueryStatsRounded';
import AccountBalanceWalletRoundedIcon from '@mui/icons-material/AccountBalanceWalletRounded';
import css from './Navigation.module.css';

const Navigation = () => (
  <nav className={css.nav} aria-label="Main navigation">
    <NavLink className={({ isActive }) => `${css.link} ${isActive ? css.active : ''}`} to="/dashboard" end>
      <HomeRoundedIcon />
      <span>Home</span>
    </NavLink>
    <NavLink className={({ isActive }) => `${css.link} ${isActive ? css.active : ''}`} to="/dashboard/statistics">
      <QueryStatsRoundedIcon />
      <span>Statistics</span>
    </NavLink>
    <NavLink className={({ isActive }) => `${css.link} ${isActive ? css.active : ''}`} to="/dashboard/budgets">
      <AccountBalanceWalletRoundedIcon />
      <span>Budgets</span>
    </NavLink>
  </nav>
);

export default Navigation;
