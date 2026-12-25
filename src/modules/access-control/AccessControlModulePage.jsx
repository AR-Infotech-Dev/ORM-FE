import { useModuleMenu } from "@shared/useModuleMenu";
import { useAuth } from "@auth/components/AuthProvider";
import ModulePageLayout from "../shared/ModulePageLayout";
import IdentitySelector from "./components/IdentitySelector";
import PermissionsMatrix from "./components/PermissionsMatrix";
import { useAccessControlModule } from "./hooks/useAccessControlModule";

function AccessControlModulePage() {
  const { title, description } = useModuleMenu({
    title: "Access Control Management",
    description: "Manage role permissions once. Changes apply to users with that role across all companies."
  });
  const { authSession } = useAuth();
  const currentUser = authSession?.user || {};

  const {
    canEdit,
    saving,
    selectedIdentity,
    setSelectedIdentity,
    loadingMenus,
    loadingPermissions,
    modules,
    hasAllModulePermissions,
    loadSelectedPermissions,
    setModulePermission,
    toggleAllModules,
    resetDefault,
    saveChanges,
  } = useAccessControlModule({ currentUser });
  
  return (
    <>
      <ModulePageLayout
        title={title}
        description={description}
        controls={
          <div className="absolute right-6 top-7 flex gap-2">
            <button
              type="button"
              className="h-8 rounded-md border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              onClick={() => loadSelectedPermissions()}
            >
              Refresh Menus
            </button>
            <button
              type="button"
              className="h-8 rounded-md border border-gray-400 bg-white px-3 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              disabled={!canEdit || saving || loadingMenus || loadingPermissions}
              onClick={resetDefault}
            >
              Reset to Default
            </button>
            <button
              type="button"
              className="h-8 rounded-md bg-blue-600 px-3 text-xs font-semibold text-white shadow-sm hover:bg-blue-700"
              disabled={!canEdit || saving || !selectedIdentity || loadingMenus || loadingPermissions || !modules.length}
              onClick={saveChanges}
            >
              Save Changes
            </button>
          </div>
        }
      >
        <div className="mt-1 grid min-h-full grid-cols-1 gap-1.5 xl:grid-cols-[290px_minmax(0,1fr)]">
          <fieldset disabled={saving} className="min-w-0">
          <IdentitySelector
            selectedIdentity={selectedIdentity}
            onSelect={setSelectedIdentity}
          />
          </fieldset>
          <PermissionsMatrix
            readOnly={!canEdit || saving}
            modules={modules}
            loadingMenus={loadingMenus}
            selectedIdentity={selectedIdentity}
            loadingPermissions={loadingPermissions}
            onEnableAll={toggleAllModules}
            enableAllLabel={hasAllModulePermissions ? "Disable All" : "Enable All"}
            onPermissionChange={setModulePermission}
          />
        </div>
      </ModulePageLayout>
    </>
  );
}

export default AccessControlModulePage;
