import { useEffect, useState } from "react";
import { labModuleSchema } from "./data/labmodule.schema";
import { useLabTableConfig } from "./hooks/useLabTableConfig";
import { useLabModule } from "./hooks/useLabModule";
import { getNextSortConfig } from "@utils/sorting";
import { useModuleFilters, useAppSelector } from "@store/hooks";
import { selectlabRows } from "./data/lab.slice";

import ModuleControls from "@shared/ModuleControls";
import ModulePageLayout from "@shared/ModulePageLayout";
import ModulePagination from "@shared/ModulePagination";
import DynamicFilter from "@components/dynamic-filter";
import ResizableTable from "@components/table/ResizableTable";
import useMenuPermissions from "@auth/utils/useMenuPermissions";
import LabForm from "./components/LabForm";
import LabTableRow from "./components/LabTableRow";

function LabModulePage({ menu_id }) {

  const resolvedMenuID = menu_id || labModuleSchema.menu_id || null;
  const permissions = useMenuPermissions(resolvedMenuID);

  const [selectedLab, setSelectedLab] = useState(null);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);

  const labList = useAppSelector(selectlabRows);

  const {
    filterState,
    setSearchText,
    applyFilterPayload,
    setSort,
    clearFilters,
  } = useModuleFilters("lab-master", labList);

  const {
    pagination,
    page,
    loading,
    deleting,
    selectedRowIds,
    getLabList,
    handlePageChange,
    handleToggleRow,
    handleToggleAllRows,
    handleDeleteSelected,
    handleDeleteRow,
  } = useLabModule({ filterState });

  const {
    sortConfig,
    resolvedColumns,
    defaultVisibleColumnKeys,
    resolvedFilterFields,
  } = useLabTableConfig({
    resolvedMenuID,
    filterState,
  });

  const handleSortChange = (columnKey) => {
    const nextSort = getNextSortConfig(sortConfig, columnKey);

    if (page !== 1) {
      handlePageChange(1);
    }

    setSort({
      order_by: nextSort.key,
      order: nextSort.direction.toUpperCase(),
    });
  };

  useEffect(() => {
    getLabList();
  }, [
    page,
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters),
  ]);

  useEffect(() => {
    if (page !== 1) {
      handlePageChange(1);
    }
  }, [
    filterState.searchText,
    filterState.order,
    filterState.order_by,
    JSON.stringify(filterState.filters),
  ]);

  return (
    <>
      <ModulePageLayout
        title={labModuleSchema.title}
        description={labModuleSchema.description}
        controls={
          <ModuleControls
            canCreate={permissions.canAdd}
            canDelete={permissions.canDelete}
            loading={loading}
            onRefresh={getLabList}
            onCreate={() => {
              setSelectedLab(null);
              setIsFlyoutOpen(true);
            }}
            onDeleteSelected={handleDeleteSelected}
            showDelete={selectedRowIds.length !== 0}
            deleteDisabled={
              deleting ||
              loading ||
              selectedRowIds.length === 0
            }
            deleteLabel={`Delete Selected${
              selectedRowIds.length
                ? ` (${selectedRowIds.length})`
                : ""
            }`}
            deleting={deleting}
            filter={
              <DynamicFilter
                filterState={filterState}
                fields={resolvedFilterFields}
                savedFilters={labModuleSchema.savedFilters}
                onSearch={setSearchText}
                onApplyFilters={applyFilterPayload}
                onSaveFilter={() => {}}
                onDeleteFilter={() => {}}
                onSelectSavedFilter={() => {}}
                onClearFilters={clearFilters}
              />
            }
          />
        }
        table={
          <ResizableTable
            loading={loading}
            menuId={resolvedMenuID}
            columns={resolvedColumns}
            rows={labList}
            storageKey="Lab-module-column-widths"
            defaultVisibleColumnKeys={defaultVisibleColumnKeys}
            sortConfig={sortConfig}
            onSortChange={handleSortChange}
            editRow={
              permissions.canEdit
                ? (lab) => {
                    setSelectedLab(lab);
                    setIsFlyoutOpen(true);
                  }
                : undefined
            }
            onDeleteRow={
              permissions.canDelete
                ? handleDeleteRow
                : undefined
            }
            allowSelection={permissions.canDelete}
            selectedRowIds={selectedRowIds}
            onToggleRow={handleToggleRow}
            onToggleAllRows={handleToggleAllRows}
            renderRow={(row, index, columns, table) => (
              <LabTableRow
                row={row}
                index={index}
                columns={columns}
                table={table}
              />
            )}
          />
        }
        footer={
          <ModulePagination
            pagination={pagination}
            onPageChange={handlePageChange}
          />
        }
      />

      <LabForm
        isOpen={isFlyoutOpen}
        onClose={() => setIsFlyoutOpen(false)}
        selectedLab={selectedLab}
        onAfterSave={getLabList}
        menu_id={resolvedMenuID}
      />
    </>
  );
}

export default LabModulePage;

