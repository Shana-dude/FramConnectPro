import React, { useState, useEffect } from 'react';
import { farmerAPI } from '../services/api';
import { LineChart, BarChart } from '../components/Charts';
import { DollarSign, TrendingUp, PackageSearch, Sprout } from 'lucide-react';
import toast from 'react-hot-toast';
import StatCard from '../components/StatCard';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const { data } = await farmerAPI.getAnalytics();
      setAnalytics(data);
    } catch (err) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  // Earnings trend from real DB data
  const lineChartData = {
    labels: analytics?.earnings_trend ? Object.keys(analytics.earnings_trend) : [],
    datasets: [{
      label: 'Earnings (₹)',
      data: analytics?.earnings_trend ? Object.values(analytics.earnings_trend) : [],
      borderColor: '#16a34a',
      backgroundColor: 'rgba(22, 163, 74, 0.1)',
      fill: true,
      tension: 0.4,
    }],
  };

  // Crop sales distribution from real DB data
  const barChartData = {
    labels: analytics?.crop_distribution ? Object.keys(analytics.crop_distribution) : [],
    datasets: [{
      label: 'Qty Sold (kg)',
      data: analytics?.crop_distribution ? Object.values(analytics.crop_distribution) : [],
      backgroundColor: [
        'rgba(22, 163, 74, 0.8)',
        'rgba(59, 130, 246, 0.8)',
        'rgba(249, 115, 22, 0.8)',
        'rgba(168, 85, 247, 0.8)',
        'rgba(236, 72, 153, 0.8)',
      ],
      borderRadius: 6,
    }],
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 font-poppins flex items-center gap-3">
          Performance Analytics <TrendingUp className="text-green-600" />
        </h1>
        <p className="text-gray-500 text-sm mt-1 font-inter">All data is live from your account — no dummy values.</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard
          title="Total Earnings"
          value={`₹ ${(analytics?.total_earnings || 0).toLocaleString()}`}
          icon={DollarSign}
          colorClass="bg-green-100 text-green-600"
        />
        <StatCard
          title="Total Orders"
          value={analytics?.total_orders ?? 0}
          icon={PackageSearch}
          colorClass="bg-blue-100 text-blue-500"
        />
        <StatCard
          title="Active Crops"
          value={analytics?.total_crops ?? 0}
          icon={Sprout}
          colorClass="bg-emerald-100 text-emerald-600"
        />
        <StatCard
          title="Top Crop"
          value={analytics?.top_crop || 'N/A'}
          icon={TrendingUp}
          colorClass="bg-purple-100 text-purple-500"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 font-poppins mb-5">Earnings Trend</h3>
          {lineChartData.labels.length === 0 ? (
            <p className="text-gray-400 text-sm py-16 text-center">No earnings data yet.</p>
          ) : (
            <div className="h-72">
              <LineChart data={lineChartData} />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl shadow-md p-6 border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 font-poppins mb-5">Crop Sales Distribution</h3>
          {barChartData.labels.length === 0 ? (
            <p className="text-gray-400 text-sm py-16 text-center">No sales data yet. Start receiving orders!</p>
          ) : (
            <div className="h-72">
              <BarChart data={barChartData} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Analytics;
