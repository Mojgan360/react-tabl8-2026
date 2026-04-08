import { Form, Modal } from "react-bootstrap";
import { Button } from "../stories/Button";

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

type OrderModalProps = {
  show: boolean;
  isEditing: boolean;
  careUnit: CareUnit;
  selectedMedicineId: string;
  quantity: string;
  draftItems: OrderItem[];
  medicines: MedicineOption[];
  onCareUnitChange: (value: CareUnit) => void;
  onSelectedMedicineIdChange: (value: string) => void;
  onQuantityChange: (value: string) => void;
  onAddItem: () => void;
  onRemoveItem: (medicineId: string) => void;
  onClose: () => void;
  onSave: () => void;
};

function OrderModal({
  show,
  isEditing,
  careUnit,
  selectedMedicineId,
  quantity,
  draftItems,
  medicines,
  onCareUnitChange,
  onSelectedMedicineIdChange,
  onQuantityChange,
  onAddItem,
  onRemoveItem,
  onClose,
  onSave,
}: OrderModalProps) {
  return (
    <Modal show={show} onHide={onClose} centered size="lg">
      <Modal.Header closeButton>
        <Modal.Title>
          {isEditing ? "Redigera bestallning" : "Skapa bestallning"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form.Group controlId="orderCareUnit">
          <Form.Label>Vardenhet</Form.Label>
          <Form.Select
            value={careUnit}
            onChange={(event) =>
              onCareUnitChange(event.target.value as CareUnit)
            }
          >
            <option value="Vardenhet Nord">Vardenhet Nord</option>
            <option value="Vardenhet Syd">Vardenhet Syd</option>
            <option value="Vardenhet Ost">Vardenhet Ost</option>
          </Form.Select>
        </Form.Group>

        <div className="order-controls mt-3">
          <select
            className="filter-select"
            value={selectedMedicineId}
            onChange={(event) => onSelectedMedicineIdChange(event.target.value)}
          >
            {medicines.map((medicine) => (
              <option key={medicine.id} value={medicine.id}>
                {medicine.namn} ({medicine.atcKod})
              </option>
            ))}
          </select>

          <input
            type="number"
            min={1}
            className="order-qty"
            value={quantity}
            onChange={(event) => onQuantityChange(event.target.value)}
            placeholder="Kvantitet"
          />

          <Button onClick={onAddItem} label="Lagg till rad" />
        </div>

        <div className="draft-list mt-3">
          {draftItems.length === 0 && (
            <p className="empty-state">Inga lakemedel i bestallningen annu.</p>
          )}

          {draftItems.map((item) => (
            <div key={item.medicineId} className="draft-row">
              <span>{item.medicineName}</span>
              <span>{item.quantity} st</span>
              <Button
                onClick={() => onRemoveItem(item.medicineId)}
                label="Ta bort"
              />
            </div>
          ))}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <Button onClick={onClose} label="Avbryt" />
        <Button
          primaryVariant="tertiary"
          onClick={onSave}
          disabled={draftItems.length === 0}
          label={isEditing ? "Spara" : "Skapa bestallning"}
        />
      </Modal.Footer>
    </Modal>
  );
}

export default OrderModal;
