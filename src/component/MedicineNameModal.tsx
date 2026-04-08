import { Form, Modal } from "react-bootstrap";
import { Button } from "../stories/Button";

type MedicineNameModalProps = {
  show: boolean;
  isEditing: boolean;
  namn: string;
  atcKod: string;
  form: string;
  styrka: string;
  lagersaldo: string;
  onNamnChange: (value: string) => void;
  onAtcKodChange: (value: string) => void;
  onFormChange: (value: string) => void;
  onStyrkaChange: (value: string) => void;
  onLagersaldoChange: (value: string) => void;
  onClose: () => void;
  onSave: () => void;
  canSave: boolean;
};

function MedicineNameModal({
  show,
  isEditing,
  namn,
  atcKod,
  form,
  styrka,
  lagersaldo,
  onNamnChange,
  onAtcKodChange,
  onFormChange,
  onStyrkaChange,
  onLagersaldoChange,
  onClose,
  onSave,
  canSave,
}: MedicineNameModalProps) {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton>
        <Modal.Title>
          {isEditing ? "Redigera lakemedel" : "Nytt lakemedel"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form.Group controlId="medicineName">
          <Form.Label>Lakemedelsnamn</Form.Label>
          <Form.Control
            type="text"
            value={namn}
            placeholder="Ange namn"
            onChange={(event) => onNamnChange(event.target.value)}
            autoFocus
          />
        </Form.Group>

        <Form.Group className="mt-3" controlId="medicineAtcKod">
          <Form.Label>ATC-kod</Form.Label>
          <Form.Control
            type="text"
            value={atcKod}
            placeholder="Ange ATC-kod"
            onChange={(event) => onAtcKodChange(event.target.value)}
          />
        </Form.Group>

        <Form.Group className="mt-3" controlId="medicineForm">
          <Form.Label>Form</Form.Label>
          <Form.Select
            value={form}
            onChange={(event) => onFormChange(event.target.value)}
          >
            <option value="Tablett">Tablett</option>
            <option value="Kapsel">Kapsel</option>
            <option value="Injektionslosning">Injektionslosning</option>
            <option value="Oral losning">Oral losning</option>
          </Form.Select>
        </Form.Group>

        <Form.Group className="mt-3" controlId="medicineStyrka">
          <Form.Label>Styrka</Form.Label>
          <Form.Control
            type="text"
            value={styrka}
            placeholder="Ange styrka"
            onChange={(event) => onStyrkaChange(event.target.value)}
          />
        </Form.Group>

        <Form.Group className="mt-3" controlId="medicineLagersaldo">
          <Form.Label>Lagersaldo</Form.Label>
          <Form.Control
            type="number"
            min={0}
            value={lagersaldo}
            placeholder="Ange lagersaldo"
            onChange={(event) => onLagersaldoChange(event.target.value)}
          />
        </Form.Group>
      </Modal.Body>

      <Modal.Footer>
        <Button onClick={onClose} label="Avbryt" />
        <Button
          primaryVariant="tertiary"
          onClick={onSave}
          disabled={!canSave}
          label="Spara"
        />
      </Modal.Footer>
    </Modal>
  );
}

export default MedicineNameModal;
