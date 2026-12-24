
"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";

import {
  Eye,
  Pencil,
  UserRound,
  Phone,
  CalendarDays,
  Users,
  ArrowUpRight,
} from "lucide-react";

import { getAvatarColor } from "@/lib/avatarColor";

function formatDate(date) {
  if (!date) return "—";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "—";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export default function CustomerTable({
  customers = [],
  onView,
  onEdit,
  onDelete,
}) {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-white">

      <Table className="min-w-[900px]">

        {/* Table Header */}
        <TableHeader>
          <TableRow className="border-b border-slate-200 bg-slate-50/80 hover:bg-slate-50/80">

            <TableHead className="h-12 w-[100px] pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Customer ID
            </TableHead>

            <TableHead className="w-[75px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Avatar
            </TableHead>

            <TableHead className="w-[230px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Customer Name
            </TableHead>

            <TableHead className="w-[160px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Phone Number
            </TableHead>

            <TableHead className="w-[150px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Registered
            </TableHead>

            <TableHead className="w-[140px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Account Status
            </TableHead>

            <TableHead className="w-[130px] pr-5 text-right text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Actions
            </TableHead>

          </TableRow>
        </TableHeader>

        {/* Table Body */}
        <TableBody>

          {customers.length === 0 && (
            <TableRow>
              <TableCell colSpan={7}>
                <div className="flex min-h-[260px] flex-col items-center justify-center text-center">

                  <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                    <Users size={28} />
                  </div>

                  <h3 className="text-sm font-bold text-slate-800">
                    No customers found
                  </h3>

                  <p className="mt-1 text-xs text-slate-400">
                    Customer records will appear here.
                  </p>

                </div>
              </TableCell>
            </TableRow>
          )}

          {customers.map((customer) => (
            <TableRow
              key={customer.id}
              className="group border-b border-slate-100 transition-colors hover:bg-blue-50/30"
            >

              {/* Customer ID */}
              <TableCell className="py-4 pl-5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-semibold text-slate-500">
                    #{customer.id}
                  </span>
                </div>
              </TableCell>

              {/* Avatar */}
              <TableCell className="py-4">
                <div
                  className={`
                    flex h-10 w-10 items-center justify-center
                    rounded-xl text-sm font-bold text-white
                    shadow-sm ring-2 ring-white
                    ${getAvatarColor(customer.name)}
                  `}
                >
                  {customer.name?.charAt(0)?.toUpperCase() || "?"}
                </div>
              </TableCell>

              {/* Name */}
              <TableCell className="py-4">
                <div className="flex min-w-0 flex-col">
                  <span className="max-w-[210px] truncate text-sm font-bold text-slate-800 transition group-hover:text-blue-600">
                    {customer.name || "Unknown Customer"}
                  </span>

                  <span className="mt-1 text-[11px] text-slate-400">
                    Customer account
                  </span>
                </div>
              </TableCell>

              {/* Phone */}
              <TableCell className="py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500">
                    <Phone size={14} />
                  </div>

                  <span className="whitespace-nowrap text-sm font-medium text-slate-600">
                    {customer.phone || "—"}
                  </span>
                </div>
              </TableCell>

              {/* Created Date */}
              <TableCell className="py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-500">
                    <CalendarDays size={14} />
                  </div>

                  <span className="whitespace-nowrap text-xs font-medium text-slate-600">
                    {formatDate(customer.createdAt)}
                  </span>
                </div>
              </TableCell>

              {/* Status */}
              <TableCell className="py-4">
                <Badge
                  variant="outline"
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-bold ${
                    customer.status
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : "border-red-200 bg-red-50 text-red-700"
                  }`}
                >
                  <span
                    className={`mr-1.5 h-1.5 w-1.5 rounded-full ${
                      customer.status
                        ? "bg-emerald-500"
                        : "bg-red-500"
                    }`}
                  />
                  {customer.status ? "ACTIVE" : "INACTIVE"}
                </Badge>
              </TableCell>

              {/* Actions */}
              <TableCell className="py-4 pr-5">
                <div className="flex items-center justify-end gap-1.5">

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => onView?.(customer)}
                    aria-label={`View ${customer.name}`}
                    title="View Customer"
                    className="h-9 w-9 rounded-xl text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                  >
                    <Eye size={17} />
                  </Button>

                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    onClick={() => onEdit?.(customer)}
                    aria-label={`Edit ${customer.name}`}
                    title="Edit Customer"
                    className="h-9 w-9 rounded-xl text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                  >
                    <Pencil size={16} />
                  </Button>

                </div>
              </TableCell>

            </TableRow>
          ))}

        </TableBody>
      </Table>
    </div>
  );
}
