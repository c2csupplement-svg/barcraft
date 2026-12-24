
"use client";

import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Package,
  Truck,
  MapPin,
  User,
  CreditCard,
  FileText,
  CalendarDays,
  Phone,
  Mail,
  Download,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Hash,
  ArrowUpRight,
  PackageCheck,
  Loader2,
  Wallet,
} from "lucide-react";
import axios from "axios";
import { useState } from "react";
import { toast } from "sonner";

const paymentColors = {
  partial_paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  paid: "border-emerald-200 bg-emerald-50 text-emerald-700",
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  failed: "border-red-200 bg-red-50 text-red-700",
};

const statusColors = {
  pending: "border-amber-200 bg-amber-50 text-amber-700",
  confirmed: "border-emerald-200 bg-emerald-50 text-emerald-700",
  placed: "border-blue-200 bg-blue-50 text-blue-700",
  ready_to_ship: "border-indigo-200 bg-indigo-50 text-indigo-700",
  on_the_way: "border-violet-200 bg-violet-50 text-violet-700",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

const shipmentColors = {
  not_shipped: "border-amber-200 bg-amber-50 text-amber-700",
  shipped: "border-blue-200 bg-blue-50 text-blue-700",
  in_transit: "border-violet-200 bg-violet-50 text-violet-700",
  delivered: "border-emerald-200 bg-emerald-50 text-emerald-700",
  cancelled: "border-red-200 bg-red-50 text-red-700",
};

function formatDate(date) {
  if (!date) return "-";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "-";

  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAmount(amount) {
  if (amount === null || amount === undefined) return "₹0";

  return `₹${Number(amount).toLocaleString("en-IN")}`;
}

function StatusBadge({ value, colors }) {
  const normalized = value?.toLowerCase();

  return (
    <Badge
      variant="outline"
      className={`whitespace-nowrap rounded-lg px-2.5 py-1 text-[10px] font-bold tracking-wide ${
        colors[normalized] ||
        "border-slate-200 bg-slate-50 text-slate-600"
      }`}
    >
      {normalized?.replaceAll("_", " ").toUpperCase() || "-"}
    </Badge>
  );
}

function SectionHeading({ icon: Icon, title, description }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Icon size={18} />
      </div>

      <div>
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {description && (
          <p className="mt-0.5 text-xs text-slate-400">{description}</p>
        )}
      </div>
    </div>
  );
}

function InfoItem({ label, value, icon: Icon, mono = false }) {
  return (
    <div className="min-w-0">
      <p className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
        {Icon && <Icon size={13} />}
        {label}
      </p>

      <p
        className={`mt-1.5 break-words text-sm font-semibold text-slate-800 ${
          mono ? "font-mono" : ""
        }`}
      >
        {value || "-"}
      </p>
    </div>
  );
}

export default function OrderTable({
  orders,
  onEdit,
  onDelete,
  onOrderClick,
}) {
  const [serviceMode, setServiceMode] = useState(false);
  const [paymentMode, setPaymentMode] = useState("");
  const [shipmentType, setShipmentType] = useState("");

  const [deliveryPathner, setDeliveryPathner] = useState([]);
  const [deliveryStatus, setDeliveyStatus] = useState(false);
  const [selectedDeliveryPartner, setSelectedDeliveryPartner] =
    useState(null);

  const [selectedOrder, setSelectedOrder] = useState(null);

  const [shipmentDetailsOpen, setShipmentDetailsOpen] = useState(false);
  const [shipmentDetails, setShipmentDetails] = useState(null);

  const [loading, setLoading] = useState(false);
  const [partnerLoading, setPartnerLoading] = useState(false);

  const [from, setFrom] = useState("201309");
  const [to, setTo] = useState("");

  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const [confirmOrder, setConfirmOrder] = useState(null);

  const resetShipmentData = () => {
    setServiceMode(false);
    setDeliveyStatus(false);
    setFrom("");
    setTo("");
    setPaymentMode("");
    setShipmentType("");
    setDeliveryPathner([]);
    setSelectedDeliveryPartner(null);
    setSelectedOrder(null);

    window.location.reload();
  };

  const openConfirmDialog = (action, order) => {
    setConfirmAction(action);
    setConfirmOrder(order);
    setConfirmDialogOpen(true);
  };

  const closeConfirmDialog = () => {
    if (loading || partnerLoading) return;

    setConfirmDialogOpen(false);
    setConfirmAction(null);
    setConfirmOrder(null);
  };

  const handleViewShipmentDetails = (e, order) => {
    e.stopPropagation();
    setShipmentDetails(order);
    setShipmentDetailsOpen(true);
  };

  const handleShipmentClick = (e, order) => {
    e.stopPropagation();

    if (
      order.displayStage === "pending" ||
      order.shipmentStatus === "cancelled"
    ) {
      return;
    }

    if (order.shipmentStatus === "not_shipped") {
      setSelectedOrder(order);
      setTo(order.shippingPincode || "");
      setServiceMode(true);
      return;
    }

    handleViewShipmentDetails(e, order);
  };

  const handleCreateVelocity = async () => {
    if (!selectedOrder) return;

    try {
      setLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const token = sessionStorage.getItem("pm_admin_token");

      const response = await axios.post(
        `${baseUrl}/api/velocity/serviceability`,
        {
          from,
          to,
          payment_mode: paymentMode,
          shipment_type: shipmentType,
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setDeliveryPathner(response.data.couriers || []);
        setServiceMode(false);
        setDeliveyStatus(true);

        toast.success("Delivery partners loaded");
      } else {
        toast.error(response.data.message || "No delivery partners found");
      }
    } catch (err) {
      console.error(
        "Serviceability error:",
        err.response?.data || err.message
      );

      toast.error(
        err.response?.data?.message || "Unable to check serviceability"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCancelShipment = async () => {
    if (!confirmOrder) return;

    try {
      setLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const token = sessionStorage.getItem("pm_admin_token");

      const response = await axios.post(
        `${baseUrl}/api/velocity/cancel/${confirmOrder.id}`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Shipment cancelled successfully");

        setConfirmDialogOpen(false);
        setConfirmAction(null);
        setConfirmOrder(null);

        window.location.reload();
      } else {
        toast.error(response.data.message || "Unable to cancel shipment");
      }
    } catch (err) {
      console.error(
        "Cancel shipment error:",
        err.response?.data || err.message
      );

      toast.error(
        err.response?.data?.message || "Cancel shipment failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCloseServiceDialog = (open) => {
    setServiceMode(open);

    if (!open) {
      setFrom("");
      setTo("");
      setPaymentMode("");
      setShipmentType("");
      setSelectedOrder(null);
    }
  };

  const handleClosePartnerDialog = (open) => {
    setDeliveyStatus(open);

    if (!open) {
      setDeliveryPathner([]);
      setSelectedDeliveryPartner(null);
      setFrom("");
      setTo("");
      setPaymentMode("");
      setShipmentType("");
      setSelectedOrder(null);
    }
  };

  const handleSelectDeliveryPartner = (partner) => {
    setSelectedDeliveryPartner(partner);
  };

  const handleConfirmDeliveryPartner = () => {
    if (!selectedOrder || !selectedDeliveryPartner) return;

    openConfirmDialog("create", selectedOrder);
  };

  const createShipment = async () => {
    if (!selectedOrder || !selectedDeliveryPartner) return;

    try {
      setPartnerLoading(true);

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL;
      const token = sessionStorage.getItem("pm_admin_token");

      const response = await axios.post(
        `${baseUrl}/api/velocity/shipment/${selectedOrder.id}`,
        {},
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        toast.success("Shipment created successfully");
        setConfirmDialogOpen(false);
        setConfirmAction(null);
        setConfirmOrder(null);
        resetShipmentData();
      } else {
        toast.error(response.data.message || "Shipment creation failed");
      }
    } catch (err) {
      console.error(
        "Create shipment error:",
        err.response?.data || err.message
      );

      toast.error(
        err.response?.data?.message || "Shipment creation failed"
      );
    } finally {
      setPartnerLoading(false);
    }
  };

  return (
    <>
      {/* Orders Table */}
      <Table className="min-w-[1450px]">

        <TableHeader>
          <TableRow className="border-b border-slate-200 bg-slate-50/80 hover:bg-slate-50/80">

            <TableHead className="h-12 w-[160px] pl-5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Order Details
            </TableHead>

            <TableHead className="w-[190px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Customer
            </TableHead>

            <TableHead className="w-[140px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Items
            </TableHead>

            <TableHead className="w-[280px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Shipping Address
            </TableHead>

            <TableHead className="w-[120px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Amount
            </TableHead>

            <TableHead className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Payment
            </TableHead>

            <TableHead className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Order Status
            </TableHead>

            <TableHead className="w-[200px] text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Shipment
            </TableHead>

            <TableHead className="whitespace-nowrap text-[11px] font-bold uppercase tracking-wider text-slate-500">
              Created
            </TableHead>

          </TableRow>
        </TableHeader>

        <TableBody>
          {orders.map((o) => (
            <TableRow
              key={o.id}
              onClick={() => onOrderClick(o)}
              className="group cursor-pointer border-b border-slate-100 transition-colors hover:bg-blue-50/30"
            >

              {/* Order */}
              <TableCell className="py-4 pl-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 transition group-hover:bg-blue-100">
                    <ShoppingBag size={17} />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900">
                      {o.orderNumber || `#${o.id}`}
                    </p>

                    <p className="mt-1 max-w-[115px] truncate text-[11px] text-slate-400">
                      ID: {o.id}
                    </p>

                    <span className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-blue-600 opacity-0 transition group-hover:opacity-100">
                      View order
                      <ArrowUpRight size={11} />
                    </span>
                  </div>
                </div>
              </TableCell>

              {/* Customer */}
              <TableCell className="py-4">
                <div className="flex items-start gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-50 text-xs font-bold text-violet-600">
                    {(o.user?.name || o.shippingFullName || "U")
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <p className="max-w-[150px] truncate text-sm font-semibold text-slate-800">
                      {o.user?.name || o.shippingFullName || "-"}
                    </p>

                    <p className="mt-1 max-w-[150px] truncate text-xs text-slate-400">
                      {o.user?.email || "-"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {o.shippingMobile || "-"}
                    </p>
                  </div>
                </div>
              </TableCell>

              {/* Items */}
              <TableCell className="py-4">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                    <Package size={16} />
                  </div>

                  <div>
                    <p className="text-sm font-bold text-slate-800">
                      {o.items?.length || 0} Items
                    </p>

                    {o.items?.length > 0 && (
                      <p className="mt-1 max-w-[110px] truncate text-xs text-slate-400">
                        {o.items[0].productName}
                        {o.items.length > 1 &&
                          ` + ${o.items.length - 1} more`}
                      </p>
                    )}
                  </div>
                </div>
              </TableCell>

              
{/* Shipping Address */}
<TableCell className="w-[280px] min-w-[240px] max-w-[280px] whitespace-normal">
  <div className="flex min-w-0 max-w-[260px] items-start gap-2">
    <MapPin
      size={15}
      className="mt-0.5 shrink-0 text-slate-400"
    />

    <div className="min-w-0 flex-1 overflow-hidden">
      <p className="break-words text-xs font-bold text-slate-800">
        {o.shippingFullName || "-"}
      </p>

      <p className="mt-1 whitespace-normal break-words text-xs leading-5 text-slate-500 [overflow-wrap:anywhere]">
        {o.shippingAddressLine1 || "-"}
        {o.shippingAddressLine2 &&
          `, ${o.shippingAddressLine2}`}
      </p>

      {o.shippingLandmark && (
        <p className="mt-1 break-words text-xs text-slate-400">
          Landmark: {o.shippingLandmark}
        </p>
      )}

      <p className="mt-1 whitespace-normal break-words text-xs text-slate-600">
        {[o.shippingCity, o.shippingState]
          .filter(Boolean)
          .join(", ")}
      </p>

      <p className="break-words text-xs text-slate-600">
        {[o.shippingCountry, o.shippingPincode]
          .filter(Boolean)
          .join(" - ")}
      </p>

      {o.shippingAddressType && (
        <Badge
          variant="outline"
          className="mt-2 rounded-md border-slate-200 bg-slate-50 text-[10px] text-slate-600"
        >
          {o.shippingAddressType}
        </Badge>
      )}
    </div>
  </div>
</TableCell>


              {/* Amount */}
              <TableCell className="py-4">
                <p className="text-sm font-bold text-slate-900">
                  {formatAmount(o.totalAmount)}
                </p>

                {Number(o.discountAmount) > 0 && (
                  <p className="mt-1 text-xs font-medium text-emerald-600">
                    Saved {formatAmount(o.discountAmount)}
                  </p>
                )}
              </TableCell>

              {/* Payment */}
              <TableCell className="py-4">
                <StatusBadge
                  value={o.paymentStatus}
                  colors={paymentColors}
                />

                <p className="mt-2 text-[11px] font-medium text-slate-400">
                  {o.paymentMethod || "-"}
                </p>
              </TableCell>

              {/* Order Status */}
              <TableCell className="py-4">
                <StatusBadge
                  value={o.displayStage}
                  colors={statusColors}
                />
              </TableCell>

              {/* Shipment */}
              <TableCell className="py-4">
                {o.displayStage === "pending" ? (
                  <span className="text-xs text-slate-400">Not available</span>
                ) : o.shipmentStatus === "not_shipped" ? (
                  <Button
                    size="sm"
                    type="button"
                    onClick={(e) => handleShipmentClick(e, o)}
                    className="h-8 rounded-lg bg-blue-600 px-3 text-xs font-bold text-white shadow-sm hover:bg-blue-700"
                  >
                    <Truck size={13} className="mr-1.5" />
                    Ship Now
                  </Button>
                ) : (
                  <div className="flex flex-col items-start gap-2">
                    <StatusBadge
                      value={o.shipmentStatus}
                      colors={shipmentColors}
                    />

                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        type="button"
                        onClick={(e) =>
                          handleViewShipmentDetails(e, o)
                        }
                        className="h-7 rounded-lg border-blue-200 px-2 text-[10px] font-semibold text-blue-600 hover:bg-blue-50"
                      >
                        Details
                      </Button>

                      {o.shipmentStatus !== "cancelled" && (
                        <Button
                          size="sm"
                          variant="outline"
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openConfirmDialog("cancel", o);
                          }}
                          className="h-7 rounded-lg border-red-200 px-2 text-[10px] font-semibold text-red-600 hover:bg-red-50"
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </TableCell>

              {/* Date */}
              <TableCell className="whitespace-nowrap py-4">
                <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                  <CalendarDays size={14} className="text-slate-400" />
                  {formatDate(o.createdAt)}
                </div>
              </TableCell>

            </TableRow>
          ))}
        </TableBody>
      </Table>

      {/* Create Shipment */}
      <Dialog
        open={serviceMode}
        onOpenChange={handleCloseServiceDialog}
      >
        <DialogContent className="overflow-hidden rounded-2xl p-0 sm:max-w-[500px]">

          <div className="bg-slate-900 px-6 py-6">
            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-white/10 text-blue-300">
              <Truck size={22} />
            </div>

            <DialogTitle className="text-xl font-bold text-white">
              Create Shipment
            </DialogTitle>

            <DialogDescription className="mt-1 text-sm text-slate-400">
              Configure shipping details for{" "}
              <span className="font-semibold text-white">
                {selectedOrder?.orderNumber ||
                  `#${selectedOrder?.id}`}
              </span>
            </DialogDescription>
          </div>

          <div className="space-y-5 p-6">

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-medium text-slate-400">
                  Pickup Pincode
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <MapPin size={14} className="text-blue-500" />
                  {from || "201309"}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <p className="text-[11px] font-medium text-slate-400">
                  Delivery Pincode
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-slate-800">
                  <MapPin size={14} className="text-emerald-500" />
                  {to || "-"}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                Payment Mode
              </label>

              <Select
                value={paymentMode}
                onValueChange={setPaymentMode}
              >
                <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50">
                  <SelectValue placeholder="Select payment mode" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="Prepaid">Prepaid</SelectItem>
                  <SelectItem value="COD">Cash on Delivery</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700">
                Shipment Type
              </label>

              <Select
                value={shipmentType}
                onValueChange={setShipmentType}
              >
                <SelectTrigger className="h-11 rounded-xl border-slate-200 bg-slate-50">
                  <SelectValue placeholder="Select shipment type" />
                </SelectTrigger>

                <SelectContent>
                  <SelectItem value="Forward">Forward</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleCloseServiceDialog(false)}
                disabled={loading}
                className="h-10 rounded-xl px-5"
              >
                Cancel
              </Button>

              <Button
                type="button"
                disabled={loading || !paymentMode || !shipmentType}
                onClick={handleCreateVelocity}
                className="h-10 rounded-xl bg-blue-600 px-5 hover:bg-blue-700"
              >
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Checking...
                  </>
                ) : (
                  <>
                    <Truck className="mr-2 h-4 w-4" />
                    Check Availability
                  </>
                )}
              </Button>
            </div>

          </div>
        </DialogContent>
      </Dialog>

      {/* Delivery Partner Selection */}
      <Dialog
        open={deliveryStatus}
        onOpenChange={handleClosePartnerDialog}
      >
        <DialogContent className="overflow-hidden rounded-2xl p-0 sm:max-w-[600px]">

          <div className="border-b border-slate-100 px-6 py-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Truck size={22} />
              </div>

              <div>
                <DialogTitle className="text-lg font-bold text-slate-900">
                  Select Delivery Partner
                </DialogTitle>

                <DialogDescription className="mt-1 text-xs text-slate-500">
                  Choose a courier for{" "}
                  {selectedOrder?.orderNumber ||
                    `#${selectedOrder?.id}`}
                </DialogDescription>
              </div>
            </div>
          </div>

          <div className="max-h-[55vh] space-y-3 overflow-y-auto p-5">

            {deliveryPathner.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-10 text-center">
                <Truck size={30} className="mb-3 text-slate-300" />

                <p className="text-sm font-semibold text-slate-700">
                  No delivery partners available
                </p>

                <p className="mt-1 text-xs text-slate-400">
                  Try checking serviceability again.
                </p>
              </div>
            ) : (
              deliveryPathner.map((partner) => {
                const isSelected =
                  selectedDeliveryPartner?.carrier_id ===
                  partner.carrier_id;

                return (
                  <button
                    key={partner.carrier_id}
                    type="button"
                    onClick={() =>
                      handleSelectDeliveryPartner(partner)
                    }
                    className={`w-full rounded-xl border p-4 text-left transition-all ${
                      isSelected
                        ? "border-blue-500 bg-blue-50/70 ring-2 ring-blue-100"
                        : "border-slate-200 bg-white hover:border-blue-200 hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4">

                      <div className="flex min-w-0 items-center gap-3">
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          <Truck size={20} />
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-bold text-slate-900">
                            {partner.carrier_name}
                          </p>

                          <p className="mt-1 text-[11px] text-slate-400">
                            Carrier ID: {partner.carrier_id}
                          </p>

                          <p className="mt-2 text-xs text-slate-500">
                            Expected delivery:{" "}
                            <span className="font-semibold text-slate-800">
                              {formatDate(
                                partner.expected_delivery_date
                              )}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                          isSelected
                            ? "border-blue-600 bg-blue-600"
                            : "border-slate-300 bg-white"
                        }`}
                      >
                        {isSelected && (
                          <CheckCircle2
                            size={14}
                            className="text-white"
                          />
                        )}
                      </div>

                    </div>
                  </button>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => handleClosePartnerDialog(false)}
              disabled={partnerLoading}
              className="rounded-xl"
            >
              Cancel
            </Button>

            <Button
              type="button"
              disabled={!selectedDeliveryPartner || partnerLoading}
              onClick={handleConfirmDeliveryPartner}
              className="rounded-xl bg-blue-600 hover:bg-blue-700"
            >
              Continue
              <ArrowUpRight className="ml-2 h-4 w-4" />
            </Button>
          </div>

        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <Dialog
        open={confirmDialogOpen}
        onOpenChange={(open) => {
          if (!open) closeConfirmDialog();
        }}
      >
        <DialogContent className="overflow-hidden rounded-2xl p-0 sm:max-w-[440px]">

          {confirmAction === "cancel" ? (
            <>
              <div className="border-b border-red-100 bg-red-50 px-6 py-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-red-100 text-red-600">
                    <AlertTriangle size={22} />
                  </div>

                  <div>
                    <DialogTitle className="text-lg font-bold text-slate-900">
                      Cancel Shipment?
                    </DialogTitle>

                    <DialogDescription className="mt-1 text-sm text-slate-600">
                      Please review before cancelling this shipment.
                    </DialogDescription>
                  </div>
                </div>
              </div>

              <div className="space-y-4 p-6">

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <InfoItem
                    label="Order Number"
                    value={
                      confirmOrder?.orderNumber ||
                      `#${confirmOrder?.id}`
                    }
                  />

                  {confirmOrder?.courierName && (
                    <div className="mt-4">
                      <InfoItem
                        label="Courier Partner"
                        value={confirmOrder.courierName}
                      />
                    </div>
                  )}

                  {confirmOrder?.awbCode && (
                    <div className="mt-4">
                      <InfoItem
                        label="AWB Number"
                        value={confirmOrder.awbCode}
                        mono
                      />
                    </div>
                  )}
                </div>

                <div className="flex gap-2 rounded-xl border border-red-100 bg-red-50 p-3">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-red-500" />

                  <p className="text-xs leading-5 text-red-700">
                    Once cancelled, this shipment cannot be undone from
                    the admin panel.
                  </p>
                </div>

              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeConfirmDialog}
                  disabled={loading}
                  className="rounded-xl"
                >
                  Keep Shipment
                </Button>

                <Button
                  type="button"
                  variant="destructive"
                  onClick={handleCancelShipment}
                  disabled={loading}
                  className="rounded-xl"
                >
                  {loading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <XCircle className="mr-2 h-4 w-4" />
                  )}
                  {loading ? "Cancelling..." : "Cancel Shipment"}
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="border-b border-emerald-100 bg-emerald-50 px-6 py-5">
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                    <PackageCheck size={22} />
                  </div>

                  <div>
                    <DialogTitle className="text-lg font-bold text-slate-900">
                      Confirm Shipment
                    </DialogTitle>

                    <DialogDescription className="mt-1 text-sm text-slate-600">
                      Review your delivery partner selection.
                    </DialogDescription>
                  </div>
                </div>
              </div>

              <div className="p-6">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">

                  <p className="mb-4 text-xs font-bold uppercase tracking-wider text-slate-400">
                    Shipment Summary
                  </p>

                  <div className="space-y-4">
                    <InfoItem
                      label="Order Number"
                      value={
                        selectedOrder?.orderNumber ||
                        `#${selectedOrder?.id}`
                      }
                    />

                    <InfoItem
                      label="Courier Partner"
                      value={selectedDeliveryPartner?.carrier_name}
                    />

                    <InfoItem
                      label="Carrier ID"
                      value={selectedDeliveryPartner?.carrier_id}
                      mono
                    />

                    <InfoItem
                      label="Expected Delivery"
                      value={formatDate(
                        selectedDeliveryPartner?.expected_delivery_date
                      )}
                    />

                    <Separator />

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Payment Mode
                      </span>

                      <Badge className="rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-50">
                        {paymentMode}
                      </Badge>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Shipment Type
                      </span>

                      <Badge className="rounded-lg bg-violet-50 text-violet-700 hover:bg-violet-50">
                        {shipmentType}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex gap-2 rounded-xl border border-emerald-100 bg-emerald-50 p-3">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />

                  <p className="text-xs leading-5 text-emerald-700">
                    Confirming will create the shipment with the selected
                    delivery partner.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-slate-100 px-6 py-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={closeConfirmDialog}
                  disabled={partnerLoading}
                  className="rounded-xl"
                >
                  Go Back
                </Button>

                <Button
                  type="button"
                  onClick={createShipment}
                  disabled={partnerLoading}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700"
                >
                  {partnerLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="mr-2 h-4 w-4" />
                  )}

                  {partnerLoading ? "Creating..." : "Confirm & Create"}
                </Button>
              </div>
            </>
          )}

        </DialogContent>
      </Dialog>

      {/* Shipment Details */}
      <Dialog
        open={shipmentDetailsOpen}
        onOpenChange={(open) => {
          setShipmentDetailsOpen(open);

          if (!open) setShipmentDetails(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-2xl p-0 sm:max-w-[750px]">

          {shipmentDetails && (
            <>
              <div className="sticky top-0 z-10 border-b border-slate-100 bg-white px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">

                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Truck size={22} />
                    </div>

                    <div>
                      <DialogTitle className="text-lg font-bold text-slate-900">
                        Shipment Details
                      </DialogTitle>

                      <DialogDescription className="mt-1 text-xs text-slate-500">
                        {shipmentDetails.orderNumber || "-"}
                      </DialogDescription>
                    </div>
                  </div>

                  <StatusBadge
                    value={shipmentDetails.shipmentStatus}
                    colors={shipmentColors}
                  />

                </div>
              </div>

              <div className="space-y-6 p-5 sm:p-6">

                {/* Shipment Information */}
                <section>
                  <SectionHeading
                    icon={Truck}
                    title="Shipment Information"
                    description="Courier and tracking information"
                  />

                  <div className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-slate-50/70 p-4 sm:grid-cols-2">

                    <InfoItem
                      label="Courier Partner"
                      value={shipmentDetails.courierName}
                    />

                    <InfoItem
                      label="AWB Number"
                      value={shipmentDetails.awbCode}
                      mono
                    />

                    <InfoItem
                      label="Velocity Order ID"
                      value={shipmentDetails.velocityOrderId}
                      mono
                    />

                    <InfoItem
                      label="Velocity Shipment ID"
                      value={shipmentDetails.velocityShipmentId}
                      mono
                    />

                    <InfoItem
                      label="Created"
                      value={formatDateTime(shipmentDetails.createdAt)}
                      icon={CalendarDays}
                    />

                    <InfoItem
                      label="Last Updated"
                      value={formatDateTime(shipmentDetails.updatedAt)}
                      icon={CalendarDays}
                    />

                  </div>

                  {shipmentDetails.labelUrl &&
                    shipmentDetails.shipmentStatus !== "cancelled" && (
                      <div className="mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          className="h-10 w-full rounded-xl border-blue-200 text-blue-600 hover:bg-blue-50 sm:w-auto"
                          onClick={() => {
                            const link = document.createElement("a");

                            link.href = shipmentDetails.labelUrl;

                            link.download = `shipping-label-${
                              shipmentDetails.trackingNumber || "label"
                            }.pdf`;

                            document.body.appendChild(link);
                            link.click();
                            document.body.removeChild(link);
                          }}
                        >
                          <FileText className="mr-2 h-4 w-4" />
                          Download Shipping Label
                          <Download className="ml-2 h-4 w-4" />
                        </Button>
                      </div>
                    )}
                </section>

                <Separator />

                {/* Customer */}
                <section>
                  <SectionHeading
                    icon={User}
                    title="Customer Details"
                    description="Customer contact information"
                  />

                  <div className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 p-4 sm:grid-cols-2">

                    <InfoItem
                      label="Customer Name"
                      value={
                        shipmentDetails.user?.name ||
                        shipmentDetails.shippingFullName
                      }
                    />

                    <InfoItem
                      label="Customer ID"
                      value={shipmentDetails.userId}
                      mono
                    />

                    <InfoItem
                      label="Email Address"
                      value={
                        shipmentDetails.user?.email ||
                        shipmentDetails.address?.email
                      }
                      icon={Mail}
                    />

                    <InfoItem
                      label="Mobile Number"
                      value={
                        shipmentDetails.shippingMobile ||
                        shipmentDetails.address?.mobile
                      }
                      icon={Phone}
                    />

                  </div>
                </section>

                <Separator />

                {/* Address */}
                <section>
                  <SectionHeading
                    icon={MapPin}
                    title="Shipping Address"
                    description="Delivery destination"
                  />

                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">

                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <p className="text-sm font-bold text-slate-900">
                        {shipmentDetails.shippingFullName ||
                          shipmentDetails.address?.fullName ||
                          "-"}
                      </p>

                      {shipmentDetails.shippingAddressType && (
                        <Badge
                          variant="outline"
                          className="rounded-lg border-blue-200 bg-blue-50 text-blue-700"
                        >
                          {shipmentDetails.shippingAddressType}
                        </Badge>
                      )}
                    </div>

                    <p className="mt-2 text-sm text-slate-500">
                      {shipmentDetails.shippingMobile ||
                        shipmentDetails.address?.mobile ||
                        "-"}
                    </p>

                    <div className="mt-3 space-y-1 text-sm leading-6 text-slate-600">
                      {shipmentDetails.shippingAddressLine1 && (
                        <p>{shipmentDetails.shippingAddressLine1}</p>
                      )}

                      {shipmentDetails.shippingAddressLine2 && (
                        <p>{shipmentDetails.shippingAddressLine2}</p>
                      )}

                      {shipmentDetails.shippingLandmark && (
                        <p>
                          Landmark: {shipmentDetails.shippingLandmark}
                        </p>
                      )}

                      <p>
                        {[
                          shipmentDetails.shippingCity,
                          shipmentDetails.shippingState,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </p>

                      <p>
                        {[
                          shipmentDetails.shippingCountry,
                          shipmentDetails.shippingPincode,
                        ]
                          .filter(Boolean)
                          .join(" - ")}
                      </p>
                    </div>

                  </div>
                </section>

                <Separator />

                {/* Items */}
                <section>
                  <SectionHeading
                    icon={Package}
                    title="Order Items"
                    description={`${shipmentDetails.items?.length || 0} products in this order`}
                  />

                  <div className="overflow-hidden rounded-xl border border-slate-200">

                    {shipmentDetails.items?.length > 0 ? (
                      <div className="divide-y divide-slate-100">

                        {shipmentDetails.items.map((item, index) => (
                          <div
                            key={item.id || index}
                            className="flex items-center justify-between gap-4 p-4 transition hover:bg-slate-50"
                          >

                            <div className="flex min-w-0 items-center gap-3">
                              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                <Package size={18} />
                              </div>

                              <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-slate-800">
                                  {item.productName || "-"}
                                </p>

                                <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-slate-400">
                                  {item.flavour && (
                                    <span>{item.flavour}</span>
                                  )}

                                  {item.size && (
                                    <span>Size: {item.size}</span>
                                  )}

                                  <span>
                                    Qty: {item.quantity || 0}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <p className="text-sm font-bold text-slate-900">
                                {formatAmount(item.priceAtPurchase)}
                              </p>

                              <p className="mt-1 text-[10px] text-slate-400">
                                Per item
                              </p>
                            </div>

                          </div>
                        ))}

                      </div>
                    ) : (
                      <div className="p-6 text-center text-sm text-slate-400">
                        No items found.
                      </div>
                    )}

                  </div>
                </section>

                <Separator />

                {/* Payment */}
                <section>
                  <SectionHeading
                    icon={CreditCard}
                    title="Order & Payment"
                    description="Order totals and payment information"
                  />

                  <div className="rounded-xl border border-slate-200 p-4">

                    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">

                      <InfoItem
                        label="Order Number"
                        value={shipmentDetails.orderNumber}
                      />

                      <InfoItem
                        label="Payment Method"
                        value={shipmentDetails.paymentMethod}
                      />

                      <div>
                        <p className="mb-2 text-xs font-medium text-slate-400">
                          Payment Status
                        </p>

                        <StatusBadge
                          value={shipmentDetails.paymentStatus}
                          colors={paymentColors}
                        />
                      </div>

                      <div>
                        <p className="mb-2 text-xs font-medium text-slate-400">
                          Order Status
                        </p>

                        <StatusBadge
                          value={shipmentDetails.displayStage}
                          colors={statusColors}
                        />
                      </div>

                    </div>

                    <Separator className="my-5" />

                    <div className="space-y-3">

                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Subtotal</span>
                        <span className="font-semibold text-slate-800">
                          {formatAmount(shipmentDetails.subtotal)}
                        </span>
                      </div>

                      <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Shipping</span>
                        <span className="font-semibold text-slate-800">
                          {formatAmount(shipmentDetails.shippingCost)}
                        </span>
                      </div>

                      {Number(shipmentDetails.discountAmount) > 0 && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">Discount</span>

                          <span className="font-semibold text-emerald-600">
                            -{formatAmount(shipmentDetails.discountAmount)}
                          </span>
                        </div>
                      )}

                      {shipmentDetails.couponCode && (
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-500">Coupon</span>

                          <span className="font-semibold text-slate-800">
                            {shipmentDetails.couponCode}
                          </span>
                        </div>
                      )}

                      <Separator />

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-sm font-bold text-slate-900">
                          Total Amount
                        </span>

                        <span className="text-xl font-bold text-blue-600">
                          {formatAmount(shipmentDetails.totalAmount)}
                        </span>
                      </div>

                    </div>
                  </div>
                </section>

                {/* Razorpay */}
                {(shipmentDetails.razorpayOrderId ||
                  shipmentDetails.razorpayPaymentId) && (
                  <>
                    <Separator />

                    <section>
                      <SectionHeading
                        icon={Wallet}
                        title="Payment Reference"
                        description="Payment gateway transaction details"
                      />

                      <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50 p-4">

                        {shipmentDetails.razorpayOrderId && (
                          <InfoItem
                            label="Razorpay Order ID"
                            value={shipmentDetails.razorpayOrderId}
                            mono
                          />
                        )}

                        {shipmentDetails.razorpayPaymentId && (
                          <InfoItem
                            label="Razorpay Payment ID"
                            value={shipmentDetails.razorpayPaymentId}
                            mono
                          />
                        )}

                      </div>
                    </section>
                  </>
                )}

                <div className="flex justify-end border-t border-slate-100 pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setShipmentDetailsOpen(false)}
                    className="h-10 rounded-xl px-6"
                  >
                    Close
                  </Button>
                </div>

              </div>
            </>
          )}

        </DialogContent>
      </Dialog>
    </>
  );
}
