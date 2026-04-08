import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "../component/DataTable";
import OrderModal from "../component/OrderModal";
import { Button } from "../stories/Button";
import "../App.css";
import type { Medicine } from "./Page1";

type OrderStatus = "Utkast" | "Skickad" | "Bekraftad" | "Levererad";

type CareUnit = "Vardenhet Nord" | "Vardenhet Syd" | "Vardenhet Ost";

type MedicineOption = {
  id: string;
  namn: string;
  atcKod: string;
};

type OrderItem = {
  medicineId: string;
  medicineName: string;
  quantity: number;
};

type Order = {
  id: number;
  careUnit: CareUnit;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
};

const initialOrders: Order[] = [
  {
    id: 1,
    careUnit: "Vardenhet Nord",
    status: "Skickad",
    createdAt: "2026-04-06",
    items: [
      { medicineId: "N02BE01", medicineName: "Alvedon", quantity: 50 },
      { medicineId: "M01AE01", medicineName: "Ipren", quantity: 30 },
    ],
  },
  {
    id: 2,
    careUnit: "Vardenhet Syd",
    status: "Bekraftad",
    createdAt: "2026-04-07",
    items: [
      { medicineId: "A10AB05", medicineName: "Insulin Aspart", quantity: 20 },
    ],
  },
];

type Page2Props = {
  medicines: Medicine[];
  onOrderDelivered: (items: OrderItem[]) => void;
};

function Page2({ medicines, onOrderDelivered }: Page2Props) {
  const medicineOptions = useMemo<MedicineOption[]>(
    () =>
      medicines.map((medicine) => ({
        id: medicine.atcKod,
        namn: medicine.namn,
        atcKod: medicine.atcKod,
      })),
    [medicines],
  );
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [selectedCareUnit, setSelectedCareUnit] =
    useState<CareUnit>("Vardenhet Nord");
  const [draftCareUnit, setDraftCareUnit] =
    useState<CareUnit>("Vardenhet Nord");
  const [selectedMedicineId, setSelectedMedicineId] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("1");
  const [draftItems, setDraftItems] = useState<OrderItem[]>([]);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const closeOrderModal = () => {
    setShowOrderModal(false);
    setEditingOrderId(null);
    setDraftCareUnit(selectedCareUnit);
    setSelectedMedicineId(medicineOptions[0]?.id ?? "");
    setQuantity("1");
    setDraftItems([]);
  };

  const openCreateModal = () => {
    setEditingOrderId(null);
    setDraftCareUnit(selectedCareUnit);
    setSelectedMedicineId(medicineOptions[0]?.id ?? "");
    setQuantity("1");
    setDraftItems([]);
    setShowOrderModal(true);
  };

  const openEditModal = (order: Order) => {
    setEditingOrderId(order.id);
    setDraftCareUnit(order.careUnit);
    setSelectedMedicineId(
      order.items[0]?.medicineId ?? medicineOptions[0]?.id ?? "",
    );
    setQuantity("1");
    setDraftItems(order.items);
    setShowOrderModal(true);
  };

  const history = useMemo(
    () => orders.filter((order) => order.careUnit === selectedCareUnit),
    [orders, selectedCareUnit],
  );

  const addItemToDraft = () => {
    const parsed = Number.parseInt(quantity, 10);
    if (Number.isNaN(parsed) || parsed <= 0) {
      return;
    }

    const selectedMedicine = medicineOptions.find(
      (medicine) => medicine.id === selectedMedicineId,
    );
    if (!selectedMedicine) {
      return;
    }

    setDraftItems((current) => {
      const existingIndex = current.findIndex(
        (item) => item.medicineId === selectedMedicine.id,
      );
      if (existingIndex >= 0) {
        return current.map((item, index) =>
          index === existingIndex
            ? { ...item, quantity: item.quantity + parsed }
            : item,
        );
      }

      return [
        ...current,
        {
          medicineId: selectedMedicine.id,
          medicineName: `${selectedMedicine.namn} (${selectedMedicine.atcKod})`,
          quantity: parsed,
        },
      ];
    });

    setQuantity("1");
  };

  const markAsDelivered = (orderId: number) => {
    const targetOrder = orders.find((order) => order.id === orderId);
    if (!targetOrder || targetOrder.status === "Levererad") {
      return;
    }

    setOrders((current) =>
      current.map((order) =>
        order.id === orderId ? { ...order, status: "Levererad" } : order,
      ),
    );

    onOrderDelivered(targetOrder.items);
  };

  const removeDraftItem = (medicineId: string) => {
    setDraftItems((current) =>
      current.filter((item) => item.medicineId !== medicineId),
    );
  };

  const saveOrder = () => {
    if (draftItems.length === 0) {
      return;
    }

    if (editingOrderId !== null) {
      setOrders((current) =>
        current.map((order) =>
          order.id === editingOrderId
            ? {
                ...order,
                careUnit: draftCareUnit,
                items: draftItems,
              }
            : order,
        ),
      );
      setSelectedCareUnit(draftCareUnit);
      closeOrderModal();
      return;
    }

    const nextId =
      orders.length === 0
        ? 1
        : Math.max(...orders.map((order) => order.id)) + 1;
    const today = new Date().toISOString().slice(0, 10);

    setOrders((current) => [
      {
        id: nextId,
        careUnit: draftCareUnit,
        status: "Utkast",
        items: draftItems,
        createdAt: today,
      },
      ...current,
    ]);

    setSelectedCareUnit(draftCareUnit);
    closeOrderModal();
  };

  const deleteOrder = (orderId: number) => {
    setOrders((current) => current.filter((order) => order.id !== orderId));
  };

  const columns = useMemo<ColumnDef<Order>[]>(
    () => [
      {
        accessorKey: "id",
        header: "Order-ID",
        cell: ({ row }) => `#${row.original.id}`,
      },
      { accessorKey: "createdAt", header: "Datum" },
      { accessorKey: "careUnit", header: "Vardenhet" },
      {
        id: "innehall",
        header: "Innehall",
        accessorFn: (row) =>
          row.items
            .map((item) => `${item.medicineName} x${item.quantity}`)
            .join(", "),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <span
            className={`status-pill status-${row.original.status.toLowerCase()}`}
          >
            {row.original.status}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <>
      <div className="order-create-standalone">
        <Button
          primaryVariant="tertiary"
          onClick={openCreateModal}
          label="Skapa en bestallning"
        />

        <div className="history-filter">
          <label htmlFor="history-unit">Historik per vardenhet</label>
          <select
            id="history-unit"
            className="filter-select"
            value={selectedCareUnit}
            onChange={(event) =>
              setSelectedCareUnit(event.target.value as CareUnit)
            }
          >
            <option value="Vardenhet Nord">Vardenhet Nord</option>
            <option value="Vardenhet Syd">Vardenhet Syd</option>
            <option value="Vardenhet Ost">Vardenhet Ost</option>
          </select>
        </div>
      </div>

      <DataTable
        title={`Bestallningshistorik - ${selectedCareUnit}`}
        searchPlaceholder="Sök"
        data={history}
        columns={columns}
        filterColumns={["careUnit", "status"]}
        getRowActions={(row) => [
          ...(row.status !== "Levererad"
            ? [
                {
                  id: "deliver",
                  label: "Markera levererad",
                  onClick: () => markAsDelivered(row.id),
                },
              ]
            : []),
          {
            id: "edit",
            label: "Redigera",
            onClick: () => openEditModal(row),
          },
          {
            id: "delete",
            label: "Radera",
            variant: "danger",
            onClick: () => deleteOrder(row.id),
          },
        ]}
      />

      <OrderModal
        show={showOrderModal}
        isEditing={editingOrderId !== null}
        careUnit={draftCareUnit}
        selectedMedicineId={selectedMedicineId}
        quantity={quantity}
        draftItems={draftItems}
        medicines={medicineOptions}
        onCareUnitChange={setDraftCareUnit}
        onSelectedMedicineIdChange={setSelectedMedicineId}
        onQuantityChange={setQuantity}
        onAddItem={addItemToDraft}
        onRemoveItem={removeDraftItem}
        onClose={closeOrderModal}
        onSave={saveOrder}
      />
    </>
  );
}

export default Page2;
