import * as React from 'react';
import { cn } from '@/lib/utils';

const Table = ({ className, ...props }) => (
  <div className="w-full overflow-auto">
    <table className={cn('w-full caption-bottom text-sm', className)} {...props} />
  </div>
);
const TableHeader = (p) => <thead className="[&_tr]:border-b" {...p} />;
const TableBody = (p) => <tbody className="[&_tr:last-child]:border-0" {...p} />;
const TableRow = ({ className, ...p }) => (
  <tr className={cn('border-b transition-colors hover:bg-muted/50', className)} {...p} />
);
const TableHead = ({ className, ...p }) => (
  <th className={cn('h-12 px-4 text-left align-middle font-medium text-muted-foreground', className)} {...p} />
);
const TableCell = ({ className, ...p }) => <td className={cn('p-4 align-middle', className)} {...p} />;

export { Table, TableHeader, TableBody, TableRow, TableHead, TableCell };
