import { useState } from "react";
import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import "./App.css";
import Page1, { initialMedicines } from "./page/Page1";
import Page2 from "./page/Page2";
import type { DeliveredItem } from "./types/app.types";
import type { Medicine } from "./types/medicine.types";

const LOW_STOCK_THRESHOLD = 50;

function App() {
  const [activePage, setActivePage] = useState<"page1" | "page2">("page1");
  const [medicines, setMedicines] = useState<Medicine[]>(initialMedicines);

  const handleOrderDelivered = (items: DeliveredItem[]) => {
    setMedicines((current) =>
      current.map((medicine) => {
        const deliveredQuantity = items
          .filter((item) => item.medicineId === medicine.atcKod)
          .reduce((sum, item) => sum + item.quantity, 0);

        if (deliveredQuantity === 0) {
          return medicine;
        }

        return {
          ...medicine,
          lagersaldo: medicine.lagersaldo + deliveredQuantity,
        };
      }),
    );
  };

  return (
    <div className="app-shell">
      <Tabs
        id="app-tabs"
        activeKey={activePage}
        onSelect={(key) => setActivePage((key as "page1" | "page2") ?? "page1")}
        className="tabs"
        justify
      >
        <Tab eventKey="page1" title="Bestallnings">
          <div className="tab-content">
            <Page1
              medicines={medicines}
              onMedicinesChange={setMedicines}
              lowStockThreshold={LOW_STOCK_THRESHOLD}
            />
          </div>
        </Tab>

        <Tab eventKey="page2" title="Lakemedel">
          <div className="tab-content">
            <Page2
              medicines={medicines}
              onOrderDelivered={handleOrderDelivered}
            />
          </div>
        </Tab>
      </Tabs>
    </div>
  );
}

export default App;
