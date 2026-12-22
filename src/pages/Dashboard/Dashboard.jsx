import { Suspense, useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import Header from '../../components/Header/Header';
import Navigation from '../../components/Navigation/Navigation';
import Balance from '../../components/Balance/Balance';
import Loader from '../../components/Loader/Loader';
import PageContainer from '../../components/PageContainer/PageContainer ';
import css from './Dashboard.module.css';
import { fetchTransactions } from '../../redux/transactions/transactions.operations';

const Dashboard = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(fetchTransactions());
  }, [dispatch]);

  return (
    <>
      <Header />
      <PageContainer>
        <div className={css.dashboardLayout}>
          <aside className={css.sidebar}>
            <Navigation />
            <Balance />
          </aside>
          <main className={css.content}>
            <Suspense fallback={<Loader />}>
              <Outlet />
            </Suspense>
          </main>
        </div>
      </PageContainer>
      <div className={css.mobileNavigation}>
        <Navigation />
      </div>
    </>
  );
};

export default Dashboard;
