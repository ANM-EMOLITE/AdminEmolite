'use client';

import dynamic from 'next/dynamic';
import type { ApexOptions } from 'apexcharts';

const ReactApexChart = dynamic(() => import('react-apexcharts'), { ssr: false });

type ChartType = 'line' | 'area' | 'bar' | 'pie' | 'donut';

export function Chart({
  type,
  series,
  options,
  height = 350,
}: {
  type: ChartType;
  series: ApexOptions['series'];
  options?: ApexOptions;
  height?: number;
}) {
  return (
    <ReactApexChart
      type={type}
      series={series}
      height={height}
      options={{ chart: { toolbar: { show: false }, fontFamily: 'inherit' }, dataLabels: { enabled: false }, ...options }}
    />
  );
}
