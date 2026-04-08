import { useCallback, useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "../component/DataTable";
import MedicineNameModal from "../component/MedicineNameModal";
import { Button } from "../stories/Button";
import "../App.css";
import { PencilFill, Trash } from "react-bootstrap-icons";

type MedicineForm = "Tablett" | "Kapsel" | "Injektionslosning" | "Oral losning";

export type Medicine = {
  id: number;
  namn: string;
  atcKod: string;
  form: MedicineForm;
  styrka: string;
  lagersaldo: number;
};

type MedicineInput = {
  namn: string;
  atcKod: string;
  form: MedicineForm;
  styrka: string;
  lagersaldo: string;
};

export const initialMedicines: Medicine[] = [
  {
    id: 1,
    namn: "Alvedon",
    atcKod: "N02BE01",
    form: "Tablett",
    styrka: "500 mg",
    lagersaldo: 240,
  },
  {
    id: 2,
    namn: "Ipren",
    atcKod: "M01AE01",
    form: "Tablett",
    styrka: "400 mg",
    lagersaldo: 180,
  },
  {
    id: 3,
    namn: "Insulin Aspart",
    atcKod: "A10AB05",
    form: "Injektionslosning",
    styrka: "100 E/ml",
    lagersaldo: 72,
  },
  {
    id: 4,
    namn: "Amoxicillin",
    atcKod: "J01CA04",
    form: "Oral losning",
    styrka: "50 mg/ml",
    lagersaldo: 34,
  },
];

const emptyInput: MedicineInput = {
  namn: "",
  atcKod: "",
  form: "Tablett",
  styrka: "",
  lagersaldo: "",
};

type Page1Props = {
  medicines: Medicine[];
  onMedicinesChange: (next: Medicine[]) => void;
  lowStockThreshold: number;
};

function Page1({
  medicines,
  onMedicinesChange,
  lowStockThreshold,
}: Page1Props) {
  const [editingId, setEditingId] = useState<number | null>(null);
  const [input, setInput] = useState<MedicineInput>(emptyInput);
  const [showNameModal, setShowNameModal] = useState(false);

  const resetForm = () => {
    setEditingId(null);
    setInput(emptyInput);
  };

  const closeNameModal = () => {
    setShowNameModal(false);
    resetForm();
  };

  const openCreateModal = () => {
    resetForm();
    setShowNameModal(true);
  };

  const onEdit = (medicine: Medicine) => {
    setEditingId(medicine.id);
    setInput({
      namn: medicine.namn,
      atcKod: medicine.atcKod,
      form: medicine.form,
      styrka: medicine.styrka,
      lagersaldo: String(medicine.lagersaldo),
    });
    setShowNameModal(true);
  };

  const onDelete = (id: number) => {
    onMedicinesChange(medicines.filter((medicine) => medicine.id !== id));
    if (editingId === id) {
      resetForm();
    }
  };

  const onSubmitNameModal = () => {
    const normalized = {
      namn: input.namn.trim(),
      atcKod: input.atcKod.trim(),
      form: input.form,
      styrka: input.styrka.trim(),
      lagersaldo: Number(input.lagersaldo),
    };

    if (
      !normalized.namn ||
      !normalized.atcKod ||
      !normalized.styrka ||
      Number.isNaN(normalized.lagersaldo) ||
      normalized.lagersaldo < 0
    ) {
      return;
    }

    if (editingId !== null) {
      onMedicinesChange(
        medicines.map((medicine) =>
          medicine.id === editingId
            ? {
                ...medicine,
                namn: normalized.namn,
                atcKod: normalized.atcKod,
                form: normalized.form,
                styrka: normalized.styrka,
                lagersaldo: normalized.lagersaldo,
              }
            : medicine,
        ),
      );
    } else {
      const nextId =
        medicines.length > 0
          ? Math.max(...medicines.map((medicine) => medicine.id)) + 1
          : 1;

      onMedicinesChange([
        ...medicines,
        {
          id: nextId,
          namn: normalized.namn,
          atcKod: normalized.atcKod,
          form: normalized.form,
          styrka: normalized.styrka,
          lagersaldo: normalized.lagersaldo,
        },
      ]);
    }

    closeNameModal();
  };

  const columns = useMemo<ColumnDef<Medicine>[]>(
    () => [
      {
        accessorKey: "namn",
        header: "Namn",
        filterOptions: {
          canFilter: true,
          dataType: "string",
          label: "Namn",
        },
      },
      {
        accessorKey: "atcKod",
        header: "ATC-kod",
        filterOptions: {
          canFilter: true,
          dataType: "string",
          label: "ATC-kod",
        },
      },
      {
        accessorKey: "form",
        header: "Form",
        filterOptions: {
          canFilter: true,
          dataType: "select",
          label: "Form",
        },
      },
      { accessorKey: "styrka", header: "Styrka" },
      {
        accessorKey: "lagersaldo",
        header: "Lagersaldo",
        filterOptions: {
          canFilter: true,
          dataType: "number",
          label: "Lagersaldo",
        },
        cell: ({ row }) => {
          const value = row.original.lagersaldo;
          const isLow = value < lowStockThreshold;
          return (
            <span className={isLow ? "stock-value is-low" : "stock-value"}>
              {value}
              {isLow && <span className="stock-warning-pill">Lagt lager</span>}
            </span>
          );
        },
      },
    ],
    [lowStockThreshold],
  );

  const lowStockCount = medicines.filter(
    (medicine) => medicine.lagersaldo < lowStockThreshold,
  ).length;

  const canSaveMedicine =
    input.namn.trim().length > 0 &&
    input.atcKod.trim().length > 0 &&
    input.styrka.trim().length > 0 &&
    input.lagersaldo.trim().length > 0 &&
    !Number.isNaN(Number(input.lagersaldo)) &&
    Number(input.lagersaldo) >= 0;
  const getContextMenuItems = useCallback(
    (row: Medicine) => [
      {
        id: "edit",
        label: "Redigera",
        icon: <PencilFill />,
        onClick: () => onEdit(row),
      },
      {
        id: "delete",
        label: "Radera",
        icon: <Trash />,
        variant: "danger" as const,
        onClick: () => onDelete(row.id),
      },
    ],
    [onDelete, onEdit],
  );

  return (
    <>
      <div className="order-create-standalone order-create-right">
        <Button
          primaryVariant="tertiary"
          onClick={openCreateModal}
          label="Nytt lakemedel"
        />
      </div>

      {/* <main className="page page-block">
        <section className="card medicine-card">
          <div className="header-row medicine-header">
            <h1>Lakemedelsregister</h1>
          </div>

          <form className="medicine-form" onSubmit={onSubmit}>
            <input
              value={input.namn}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  namn: event.target.value,
                }))
              }
              placeholder="Namn"
              required
            />
            <input
              value={input.atcKod}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  atcKod: event.target.value,
                }))
              }
              placeholder="ATC-kod"
              required
            />
            <select
              value={input.form}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  form: event.target.value as MedicineForm,
                }))
              }
            >
              <option value="Tablett">Tablett</option>
              <option value="Kapsel">Kapsel</option>
              <option value="Injektionslosning">Injektionslosning</option>
              <option value="Oral losning">Oral losning</option>
            </select>
            <input
              value={input.styrka}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  styrka: event.target.value,
                }))
              }
              placeholder="Styrka"
              required
            />
            <input
              type="number"
              min={0}
              value={input.lagersaldo}
              onChange={(event) =>
                setInput((current) => ({
                  ...current,
                  lagersaldo: event.target.value,
                }))
              }
              placeholder="Lagersaldo"
              required
            />

            <div className="form-actions">
              <button className="action-button save" type="submit">
                {editingId !== null ? "Spara" : "Lagg till"}
              </button>
              {editingId !== null && (
                <button
                  className="action-button ghost"
                  type="button"
                  onClick={resetForm}
                >
                  Avbryt
                </button>
              )}
            </div>
          </form>
        </section>
      </main> */}

      <DataTable
        title="Lakemedel"
        searchPlaceholder="Sök"
        data={medicines}
        columns={columns}
        filterColumns={["namn", "atcKod", "form", "lagersaldo"]}
        headerLeftSlot={
          <div className="inventory-alert-banner" role="status">
            Threshold: {lowStockThreshold}. {lowStockCount} lakemedel under
            minsta niva.
          </div>
        }
        getRowActions={getContextMenuItems}
      />

      <MedicineNameModal
        show={showNameModal}
        isEditing={editingId !== null}
        namn={input.namn}
        atcKod={input.atcKod}
        form={input.form}
        styrka={input.styrka}
        lagersaldo={input.lagersaldo}
        onNamnChange={(value) =>
          setInput((current) => ({
            ...current,
            namn: value,
          }))
        }
        onAtcKodChange={(value) =>
          setInput((current) => ({
            ...current,
            atcKod: value,
          }))
        }
        onFormChange={(value) =>
          setInput((current) => ({
            ...current,
            form: value as MedicineForm,
          }))
        }
        onStyrkaChange={(value) =>
          setInput((current) => ({
            ...current,
            styrka: value,
          }))
        }
        onLagersaldoChange={(value) =>
          setInput((current) => ({
            ...current,
            lagersaldo: value,
          }))
        }
        onClose={closeNameModal}
        onSave={onSubmitNameModal}
        canSave={canSaveMedicine}
      />
    </>
  );
}

export default Page1;
