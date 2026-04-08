import { useMemo } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ColumnDef } from "@tanstack/react-table";
import DataTable from "../component/DataTable";
import type { Person, PersonTableArgs } from "../types/storybook.types";

const people: Person[] = [
  {
    id: 1,
    name: "Anna Lind",
    role: "Frontend",
    city: "Stockholm",
    age: 28,
    status: "Active",
  },
  {
    id: 2,
    name: "Erik Berg",
    role: "Backend",
    city: "Gothenburg",
    age: 34,
    status: "Offline",
  },
  {
    id: 3,
    name: "Maja Holm",
    role: "UX Designer",
    city: "Malmo",
    age: 30,
    status: "Vacation",
  },
  {
    id: 4,
    name: "Johan Ek",
    role: "QA Engineer",
    city: "Uppsala",
    age: 26,
    status: "Active",
  },
];

function PersonTable(args: PersonTableArgs) {
  const columns = useMemo<ColumnDef<Person>[]>(
    () => [
      { accessorKey: "name", header: "Namn" },
      { accessorKey: "role", header: "Roll" },
      { accessorKey: "city", header: "Stad" },
      { accessorKey: "age", header: "Alder" },
      { accessorKey: "status", header: "Status" },
    ],
    [],
  );

  return <DataTable<Person> data={people} columns={columns} {...args} />;
}

const meta = {
  title: "Components/DataTable",
  component: PersonTable,
  parameters: {
    layout: "fullscreen",
  },
  args: {
    title: "Team Table",
    searchPlaceholder: "Sok i tabellen...",
    enableGlobalSearch: true,
    showColumnFilters: true,
    filterColumns: ["name", "role", "status"],
  },
} satisfies Meta<typeof PersonTable>;

export default meta;

export const Default: StoryObj<typeof meta> = {};

export const WithCustomTitle: StoryObj<typeof meta> = {
  args: {
    title: "Konsulter",
    searchPlaceholder: "Filtrera konsulter...",
  },
};

export const WithoutGlobalSearch: StoryObj<typeof meta> = {
  args: {
    title: "Utan global sok",
    enableGlobalSearch: false,
    showColumnFilters: true,
  },
};

export const OnlyNameAndStatusFilter: StoryObj<typeof meta> = {
  args: {
    title: "Filter pa utvalda kolumner",
    filterColumns: ["name", "status"],
  },
};
