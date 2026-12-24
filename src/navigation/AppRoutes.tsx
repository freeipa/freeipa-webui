import * as React from "react";
// React router dom
import { Navigate, Route, Routes } from "react-router";
import { NotFound } from "src/components/errors/PageErrors";
// Redux
import { useAppSelector } from "src/store/hooks";

// PAGE COMPONENTS
import ActiveUsers from "src/pages/ActiveUsers/ActiveUsers";
import ActiveUsersTabs from "src/pages/ActiveUsers/ActiveUsersTabs";
import StageUsers from "src/pages/StageUsers/StageUsers";
import StageUsersTabs from "src/pages/StageUsers/StageUsersTabs";
import PreservedUsers from "src/pages/PreservedUsers/PreservedUsers";
import PreservedUsersTabs from "src/pages/PreservedUsers/PreservedUsersTabs";
import UserGroups from "src/pages/UserGroups/UserGroups";
import HostGroups from "src/pages/HostGroups/HostGroups";
import Netgroups from "src/pages/Netgroups/Netgroups";
import Hosts from "src/pages/Hosts/Hosts";
import HostsTabs from "src/pages/Hosts/HostsTabs";
import Services from "src/pages/Services/Services";
import ServicesTabs from "src/pages/Services/ServicesTabs";
import IDViews from "src/pages/IDViews/IDViews";
import AutoMemHostRules from "src/pages/AutoMemHostRules/AutoMemHostRules";
import AutoMemUserRules from "src/pages/AutoMemUserRules/AutoMemUserRules";
import AutoMemRulesTabs from "src/pages/AutoMemUserRules/AutoMemRulesTabs";
import HBACRules from "src/pages/HBACRules/HBACRules";
import HBACServices from "src/pages/HBACServices/HBACServices";
import HBACServiceGroups from "src/pages/HBACServiceGroups/HBACServiceGroups";
import HBACTest from "src/pages/HBACTest/HBACTest";
import SudoRules from "src/pages/SudoRules/SudoRules";
import SudoRulesTabs from "src/pages/SudoRules/SudoRulesTabs";
import SudoCmds from "src/pages/SudoCmds/SudoCmds";
import SudoCmdsTabs from "src/pages/SudoCmds/SudoCmdsTabs";
import SudoCmdGroups from "src/pages/SudoCmdGroups/SudoCmdGroups";
import SudoCmdGroupsTabs from "src/pages/SudoCmdGroups/SudoCmdGroupsTabs";
import SELinuxUserMaps from "src/pages/SELinuxUserMaps/SELinuxUserMaps";
import SELinuxUserMapsTabs from "src/pages/SELinuxUserMaps/SELinuxUserMapsTabs";
import PasswordPolicies from "src/pages/PasswordPolicies/PasswordPolicies";
import KrbTicketPolicy from "src/pages/KrbTicketPolicy/KrbTicketPolicy";
import UserGroupsTabs from "src/pages/UserGroups/UserGroupsTabs";
import HostGroupsTabs from "src/pages/HostGroups/HostGroupsTabs";
import IDViewsTabs from "src/pages/IDViews/IDViewsTabs";
import OidcAutoLogin from "src/pages/Login/OidcAutoLogin";
import NetgroupsTabs from "src/pages/Netgroups/NetgroupsTabs";
import HBACServicesTabs from "src/pages/HBACServices/HBACServicesTabs";
import HBACRulesTabs from "src/pages/HBACRules/HBACRulesTabs";
import HBACServiceGroupsTabs from "src/pages/HBACServiceGroups/HBACServiceGroupsTabs";
import ResetPasswordPage from "src/pages/Login/ResetPasswordPage";
import SetupBrowserConfig from "src/pages/SetupBrowserConfig";
import Configuration from "src/pages/Configuration/Configuration";
import SyncOtpPage from "src/pages/Login/SyncOtpPage";
import SubordinateIDs from "src/pages/SubordinateIDs/SubordinateIDs";
import SubIdsStatistics from "src/pages/SubordinateIDs/SubIdsStatistics";
import SubIdsTabs from "src/pages/SubordinateIDs/SubIdsTabs";
import PasswordPoliciesTabs from "src/pages/PasswordPolicies/PasswordPoliciesTabs";
import IdpReferences from "src/pages/IdPReferences/IdpReferences";
import IdpReferencesTabs from "src/pages/IdPReferences/IdpReferencesTabs";
import CertificateMappingPage from "src/pages/CertificateMapping/CertificateMapping";
import CertificateMappingGlobalConfig from "src/pages/CertificateMapping/CertificateMappingGlobalConfig";
import CertificateMappingMatch from "src/pages/CertificateMapping/CertificateMappingMatch";
import CertificateMappingTabs from "src/pages/CertificateMapping/CertificateMappingTabs";
import DnsZones from "src/pages/DNSZones/DnsZones";
import DnsZonesTabs from "src/pages/DNSZones/DnsZonesTabs";
import DnsForwardZones from "src/pages/DNSZones/DnsForwardZones";
import DnsForwardZonesTabs from "src/pages/DNSZones/DnsForwardZonesTabs";
import DnsResourceRecordsPreSettings from "src/pages/DNSZones/DnsResourceRecordsPreSettings";
import DnsServers from "src/pages/DNSZones/DnsServers";
import DnsServersTabs from "src/pages/DNSZones/DnsServersTabs";
import DnsGlobalConfig from "src/pages/DNSZones/DnsGlobalConfig";
import IdRanges from "src/pages/IdRanges/IdRanges";
import { useConfigurationSettings } from "src/utils/configurationSettings";
import Trusts from "src/pages/Trusts/Trusts";
import TrustsTabs from "src/pages/Trusts/TrustsTabs";
import IdRangesTabs from "src/pages/IdRanges/IdRangesTabs";
import GlobalTrustConfig from "src/pages/Trusts/GlobalTrustConfig";
import OtpTokens from "src/pages/OtpTokens/OtpTokens";
import AutomountLocations from "src/pages/AutomountLocations/AutomountLocations";
import TopologyGraph from "src/pages/Topology/TopologyGraph";
import TopologySuffixes from "src/pages/Topology/TopologySuffixes";
import TopologySuffixesTabs from "src/pages/Topology/TopologySuffixesTabs";
import IpaServers from "src/pages/Topology/IpaServers";
import OtpTokensTabs from "src/pages/OtpTokens/OtpTokensTabs";
import Roles from "src/pages/Roles/Roles";
import RolesTabs from "src/pages/Roles/RolesTabs";
import Privileges from "src/pages/Privileges/Privileges";
import PrivilegesTabs from "src/pages/Privileges/PrivilegesTabs";
import Permissions from "src/pages/Permissions/Permissions";
import PermissionsTabs from "src/pages/Permissions/PermissionsTabs";
import SelfServicePermissions from "src/pages/SelfServicePermissions/SelfServicePermissions";
import SelfServicePermissionsTabs from "src/pages/SelfServicePermissions/SelfServicePermissionsTabs";
import { AppLayout } from "src/AppLayout";
import Delegations from "src/pages/Delegations/Delegations";
import DelegationsTabs from "src/pages/Delegations/DelegationsTabs";
import SystemAccounts from "src/pages/SystemAccounts/SystemAccounts";
import SystemAccountTabs from "src/pages/SystemAccounts/SystemAccountTabs";
import RadiusServers from "src/pages/RadiusServers/RadiusServers";
import RadiusServersTabs from "src/pages/RadiusServers/RadiusServersTabs";
// Ahdapa (OAuth2/IdP) pages
import AhdapaClients from "src/pages/AhdapaClients/AhdapaClients";
import AhdapaClientsTabs from "src/pages/AhdapaClients/AhdapaClientsTabs";
import AhdapaScopes from "src/pages/AhdapaScopes/AhdapaScopes";
import AhdapaKeys from "src/pages/AhdapaKeys/AhdapaKeys";
import AhdapaNodes from "src/pages/AhdapaNodes/AhdapaNodes";
import AhdapaAudit from "src/pages/AhdapaAudit/AhdapaAudit";
import AhdapaHbac from "src/pages/AhdapaHbac/AhdapaHbac";
import AhdapaHbacTabs from "src/pages/AhdapaHbac/AhdapaHbacTabs";
import AhdapaFederatedAccounts from "src/pages/AhdapaFederatedAccounts/AhdapaFederatedAccounts";
import AhdapaFederationPolicies from "src/pages/AhdapaFederationPolicies/AhdapaFederationPolicies";
import AhdapaFederationPoliciesTabs from "src/pages/AhdapaFederationPolicies/AhdapaFederationPoliciesTabs";
import AhdapaIpaIdps from "src/pages/AhdapaIpaIdps/AhdapaIpaIdps";
import AhdapaIpaIdpsTabs from "src/pages/AhdapaIpaIdps/AhdapaIpaIdpsTabs";
import AhdapaSpiffe from "src/pages/AhdapaSpiffe/AhdapaSpiffe";
import AhdapaSpiffeTabs from "src/pages/AhdapaSpiffe/AhdapaSpiffeTabs";
import AhdapaSaml2Sps from "src/pages/AhdapaSaml2Sps/AhdapaSaml2Sps";
import AhdapaSaml2SpsTabs from "src/pages/AhdapaSaml2Sps/AhdapaSaml2SpsTabs";
import AhdapaSaml2Idps from "src/pages/AhdapaSaml2Idps/AhdapaSaml2Idps";
import AhdapaSaml2IdpsTabs from "src/pages/AhdapaSaml2Idps/AhdapaSaml2IdpsTabs";

// Renders routes (React)
export const AppRoutes = (): React.ReactElement => {
  // Redux: Get if user is logged in
  const loggedInUser = useAppSelector((state) => state.global.loggedInUser);

  const configurationSettings = useConfigurationSettings();
  const dnsIsEnabled = configurationSettings.dnsIsEnabled;
  const ahdapaIsAvailable = configurationSettings.ahdapaIsAvailable;

  return (
    <Routes>
      {loggedInUser !== "" ? (
        <>
          <Route path="/" element={<AppLayout />}>
            <Route path="active-users">
              <Route path="" element={<ActiveUsers />} />
              <Route path=":uid">
                <Route path="" element={<ActiveUsersTabs memberof="" />} />
                <Route
                  path="memberof_group"
                  element={<ActiveUsersTabs memberof="group" />}
                />
                <Route
                  path="memberof_netgroup"
                  element={<ActiveUsersTabs memberof="netgroup" />}
                />
                <Route
                  path="memberof_role"
                  element={<ActiveUsersTabs memberof="role" />}
                />
                <Route
                  path="memberof_hbacrule"
                  element={<ActiveUsersTabs memberof="hbacrule" />}
                />
                <Route
                  path="memberof_sudorule"
                  element={<ActiveUsersTabs memberof="sudorule" />}
                />
                <Route
                  path="memberof_subid"
                  element={<ActiveUsersTabs memberof="subid" />}
                />
              </Route>
            </Route>
            <Route path="stage-users">
              <Route path="" element={<StageUsers />} />
              <Route path=":uid">
                <Route path="" element={<StageUsersTabs />} />
              </Route>
            </Route>
            <Route path="preserved-users">
              <Route path="" element={<PreservedUsers />} />
              <Route path=":uid">
                <Route path="" element={<PreservedUsersTabs />} />
              </Route>
            </Route>
            <Route path="hosts">
              <Route path="" element={<Hosts />} />
              <Route path=":fqdn">
                <Route path="" element={<HostsTabs section="settings" />} />
                <Route
                  path="memberof_hostgroup"
                  element={<HostsTabs section="memberof_hostgroup" />}
                />
                <Route
                  path="memberof_netgroup"
                  element={<HostsTabs section="memberof_netgroup" />}
                />
                <Route
                  path="memberof_role"
                  element={<HostsTabs section="memberof_role" />}
                />
                <Route
                  path="memberof_hbacrule"
                  element={<HostsTabs section="memberof_hbacrule" />}
                />
                <Route
                  path="memberof_sudorule"
                  element={<HostsTabs section="memberof_sudorule" />}
                />
                <Route
                  path="managedby_host"
                  element={<HostsTabs section="managedby" />}
                />
              </Route>
            </Route>
            <Route path="services">
              <Route path="" element={<Services />} />
              <Route path=":id">
                <Route path="" element={<ServicesTabs section="settings" />} />
                <Route
                  path="memberof_role"
                  element={<ServicesTabs section="memberof" />}
                />
                <Route
                  path="managedby_host"
                  element={<ServicesTabs section="managedby" />}
                />
              </Route>
            </Route>
            <Route path="user-groups">
              <Route path="" element={<UserGroups />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<UserGroupsTabs section="settings" />}
                />
                <Route
                  path="member_user"
                  element={<UserGroupsTabs section="member_user" />}
                />
                <Route
                  path="member_group"
                  element={<UserGroupsTabs section="member_group" />}
                />
                <Route
                  path="member_service"
                  element={<UserGroupsTabs section="member_service" />}
                />
                <Route
                  path="member_external"
                  element={<UserGroupsTabs section="member_external" />}
                />
                <Route
                  path="memberof_usergroup"
                  element={<UserGroupsTabs section="memberof_usergroup" />}
                />
                <Route
                  path="memberof_netgroup"
                  element={<UserGroupsTabs section="memberof_netgroup" />}
                />
                <Route
                  path="memberof_role"
                  element={<UserGroupsTabs section="memberof_role" />}
                />
                <Route
                  path="memberof_hbacrule"
                  element={<UserGroupsTabs section="memberof_hbacrule" />}
                />
                <Route
                  path="memberof_sudorule"
                  element={<UserGroupsTabs section="memberof_sudorule" />}
                />
                <Route
                  path="manager_user"
                  element={<UserGroupsTabs section="manager_user" />}
                />
                <Route
                  path="manager_usergroup"
                  element={<UserGroupsTabs section="manager_usergroup" />}
                />
              </Route>
            </Route>
            <Route path="host-groups">
              <Route path="" element={<HostGroups />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<HostGroupsTabs section="settings" />}
                />
                <Route
                  path="member_host"
                  element={<HostGroupsTabs section="member_host" />}
                />
                <Route
                  path="member_hostgroup"
                  element={<HostGroupsTabs section="member_hostgroup" />}
                />
                <Route
                  path="memberof_hostgroup"
                  element={<HostGroupsTabs section="memberof_hostgroup" />}
                />
                <Route
                  path="memberof_netgroup"
                  element={<HostGroupsTabs section="memberof_netgroup" />}
                />
                <Route
                  path="memberof_hbacrule"
                  element={<HostGroupsTabs section="memberof_hbacrule" />}
                />
                <Route
                  path="memberof_sudorule"
                  element={<HostGroupsTabs section="memberof_sudorule" />}
                />
                <Route
                  path="manager_user"
                  element={<HostGroupsTabs section="manager_user" />}
                />
                <Route
                  path="manager_usergroup"
                  element={<HostGroupsTabs section="manager_usergroup" />}
                />
              </Route>
            </Route>
            <Route path="netgroups">
              <Route path="" element={<Netgroups />} />
              <Route path=":cn">
                <Route path="" element={<NetgroupsTabs section="settings" />} />
                <Route
                  path="member_user"
                  element={<NetgroupsTabs section="member_user" />}
                />
                <Route
                  path="member_group"
                  element={<NetgroupsTabs section="member_group" />}
                />
                <Route
                  path="member_host"
                  element={<NetgroupsTabs section="member_host" />}
                />
                <Route
                  path="member_hostgroup"
                  element={<NetgroupsTabs section="member_hostgroup" />}
                />
                <Route
                  path="member_netgroup"
                  element={<NetgroupsTabs section="member_netgroup" />}
                />
                <Route
                  path="memberof_netgroup"
                  element={<NetgroupsTabs section="memberof_netgroup" />}
                />
              </Route>
            </Route>
            <Route path="id-views">
              <Route path="" element={<IDViews />} />
              <Route path=":cn">
                <Route path="" element={<IDViewsTabs section="settings" />} />
                <Route
                  path="override-users"
                  element={<IDViewsTabs section="override-users" />}
                />
                <Route
                  path="override-groups"
                  element={<IDViewsTabs section="override-groups" />}
                />
                <Route
                  path="appliedto"
                  element={<IDViewsTabs section="appliedto" />}
                />
              </Route>
            </Route>
            <Route path="user-group-rules">
              <Route path="" element={<AutoMemUserRules />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={
                    <AutoMemRulesTabs
                      section="settings"
                      automemberType="group"
                    />
                  }
                />
              </Route>
            </Route>
            <Route path="host-group-rules">
              <Route path="" element={<AutoMemHostRules />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={
                    <AutoMemRulesTabs
                      section="settings"
                      automemberType="hostgroup"
                    />
                  }
                />
              </Route>
            </Route>
            <Route path="hbac-rules">
              <Route path="" element={<HBACRules />} />
              <Route path=":cn">
                <Route path="" element={<HBACRulesTabs section="settings" />} />
              </Route>
            </Route>
            <Route path="subordinate-ids">
              <Route path="" element={<SubordinateIDs />} />
              <Route path=":ipauniqueid">
                <Route path="" element={<SubIdsTabs section="settings" />} />
              </Route>
            </Route>
            <Route path="subordinate-id-statistics">
              <Route path="" element={<SubIdsStatistics />} />
            </Route>
            <Route path="hbac-services">
              <Route path="" element={<HBACServices />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<HBACServicesTabs section="settings" />}
                />
                <Route
                  path="memberof_hbacsvcgroup"
                  element={<HBACServicesTabs section="memberof_hbacsvcgroup" />}
                />
              </Route>
            </Route>
            <Route path="hbac-service-groups">
              <Route path="" element={<HBACServiceGroups />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<HBACServiceGroupsTabs section="settings" />}
                />
                <Route
                  path="member_hbacsvc"
                  element={<HBACServiceGroupsTabs section="member_hbacsvc" />}
                />
              </Route>
            </Route>
            <Route path="hbac-test">
              <Route path="" element={<HBACTest />} />
            </Route>
            <Route path="sudo-rules">
              <Route path="" element={<SudoRules />} />
              <Route
                path=":cn"
                element={<SudoRulesTabs section="settings" />}
              />
            </Route>
            <Route path="sudo-commands">
              <Route path="" element={<SudoCmds />} />
              <Route path=":sudocmd">
                <Route path="" element={<SudoCmdsTabs section="settings" />} />
                <Route
                  path="memberof_sudocmdgroup"
                  element={<SudoCmdsTabs section="memberof_sudocmdgroup" />}
                />
              </Route>
            </Route>
            <Route path="sudo-command-groups">
              <Route path="" element={<SudoCmdGroups />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<SudoCmdGroupsTabs section="settings" />}
                />
                <Route
                  path="member_sudocmd"
                  element={<SudoCmdGroupsTabs section="member_sudocmd" />}
                />
              </Route>
            </Route>
            <Route path="selinux-user-maps">
              <Route path="" element={<SELinuxUserMaps />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<SELinuxUserMapsTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="password-policies">
              <Route path="" element={<PasswordPolicies />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<PasswordPoliciesTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="kerberos-ticket-policy">
              <Route path="" element={<KrbTicketPolicy />} />
            </Route>
            <Route path="otp-tokens">
              <Route path="" element={<OtpTokens />} />
              <Route path=":ipatokenuniqueid">
                <Route path="" element={<OtpTokensTabs section="settings" />} />
                <Route
                  path="managedby_user"
                  element={<OtpTokensTabs section="managedby_user" />}
                />
              </Route>
            </Route>
            <Route path="radius-servers">
              <Route path="" element={<RadiusServers />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<RadiusServersTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="identity-provider-references">
              <Route path="" element={<IdpReferences />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<IdpReferencesTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="cert-id-mapping-rules">
              <Route path="" element={<CertificateMappingPage />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<CertificateMappingTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="cert-id-mapping-global-config">
              <Route path="" element={<CertificateMappingGlobalConfig />} />
            </Route>
            <Route path="cert-id-mapping-match">
              <Route path="" element={<CertificateMappingMatch />} />
            </Route>
            {dnsIsEnabled && (
              <Route path="dns-zones">
                <Route path="" element={<DnsZones />} />
                <Route path=":idnsname">
                  <Route
                    path=""
                    element={<DnsZonesTabs section="settings" />}
                  />
                  <Route path="dns-records">
                    <Route
                      path=""
                      element={<DnsZonesTabs section="dns-records" />}
                    />
                    <Route
                      path=":recordName"
                      element={<DnsResourceRecordsPreSettings />}
                    />
                  </Route>
                </Route>
              </Route>
            )}
            <Route path="dns-forward-zones">
              <Route path="" element={<DnsForwardZones />} />
              <Route path=":idnsname">
                <Route
                  path=""
                  element={<DnsForwardZonesTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="dns-servers">
              <Route path="" element={<DnsServers />} />
              <Route path=":idnsserverid">
                <Route
                  path=""
                  element={<DnsServersTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="dns-global-config">
              <Route path="" element={<DnsGlobalConfig />} />
            </Route>
            <Route path="automount-locations">
              <Route path="" element={<AutomountLocations />} />
            </Route>
            <Route path="id-ranges">
              <Route path="" element={<IdRanges />} />
              <Route path=":cn">
                <Route path="" element={<IdRangesTabs section="settings" />} />
              </Route>
            </Route>
            <Route path="trusts">
              <Route path="" element={<Trusts />} />
              <Route path=":cn">
                <Route path="" element={<TrustsTabs section="settings" />} />
                <Route path="trusted-domains">
                  <Route
                    path=""
                    element={<TrustsTabs section="trusted-domains" />}
                  />
                </Route>
              </Route>
            </Route>
            <Route path="trusts-config">
              <Route path="" element={<GlobalTrustConfig />} />
            </Route>
            <Route path="topology-graph">
              <Route path="" element={<TopologyGraph />} />
            </Route>
            <Route path="topology-suffixes">
              <Route path="" element={<TopologySuffixes />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<TopologySuffixesTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="ipa-servers">
              <Route path="" element={<IpaServers />} />
            </Route>
            <Route path="roles">
              <Route path="" element={<Roles />} />
              <Route path=":cn">
                <Route path="" element={<RolesTabs section="settings" />} />
                <Route
                  path="member_user"
                  element={<RolesTabs section="member_user" />}
                />
                <Route
                  path="member_group"
                  element={<RolesTabs section="member_group" />}
                />
                <Route
                  path="member_host"
                  element={<RolesTabs section="member_host" />}
                />
                <Route
                  path="member_hostgroup"
                  element={<RolesTabs section="member_hostgroup" />}
                />
                <Route
                  path="member_service"
                  element={<RolesTabs section="member_service" />}
                />
                <Route
                  path="member_idoverrideuser"
                  element={<RolesTabs section="member_idoverrideuser" />}
                />
                <Route
                  path="member_sysaccount"
                  element={<RolesTabs section="member_sysaccount" />}
                />
                <Route
                  path="privileges"
                  element={<RolesTabs section="privileges" />}
                />
              </Route>
            </Route>
            <Route path="privileges">
              <Route path="" element={<Privileges />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<PrivilegesTabs section="settings" />}
                />
                <Route
                  path="permissions"
                  element={<PrivilegesTabs section="permissions" />}
                />
                <Route
                  path="member_role"
                  element={<PrivilegesTabs section="member_role" />}
                />
              </Route>
            </Route>
            <Route path="permissions">
              <Route path="" element={<Permissions />} />
              <Route path=":cn">
                <Route
                  path=""
                  element={<PermissionsTabs section="settings" />}
                />
                <Route
                  path="privileges"
                  element={<PermissionsTabs section="privileges" />}
                />
              </Route>
            </Route>
            <Route path="selfservice-permissions">
              <Route path="" element={<SelfServicePermissions />} />
              <Route path=":aciname">
                <Route
                  path=""
                  element={<SelfServicePermissionsTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="delegations">
              <Route path="" element={<Delegations />} />
              <Route path=":aciname">
                <Route
                  path=""
                  element={<DelegationsTabs section="settings" />}
                />
              </Route>
            </Route>
            <Route path="system-accounts">
              <Route path="" element={<SystemAccounts />} />
              <Route path=":uid">
                <Route
                  path=""
                  element={<SystemAccountTabs section="settings" />}
                />
                <Route
                  path="member_role"
                  element={<SystemAccountTabs section="member_role" />}
                />
              </Route>
            </Route>
            <Route path="configuration" element={<Configuration />} />
            {/* Ahdapa (OAuth2 / IdP) routes */}
            {ahdapaIsAvailable && (
              <>
                <Route path="oauth2-clients">
                  <Route path="" element={<AhdapaClients />} />
                  <Route path=":client_id">
                    <Route
                      path=""
                      element={<AhdapaClientsTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-scopes">
                  <Route path="" element={<AhdapaScopes />} />
                </Route>
                <Route path="oauth2-hbac">
                  <Route path="" element={<AhdapaHbac />} />
                  <Route path=":id">
                    <Route
                      path=""
                      element={<AhdapaHbacTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-spiffe">
                  <Route path="" element={<AhdapaSpiffe />} />
                  <Route path=":id">
                    <Route
                      path=""
                      element={<AhdapaSpiffeTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-federated-accounts">
                  <Route path="" element={<AhdapaFederatedAccounts />} />
                </Route>
                <Route path="oauth2-federation-policies">
                  <Route path="" element={<AhdapaFederationPolicies />} />
                  <Route path=":key">
                    <Route
                      path=""
                      element={
                        <AhdapaFederationPoliciesTabs section="settings" />
                      }
                    />
                  </Route>
                </Route>
                <Route path="oauth2-ipa-idps">
                  <Route path="" element={<AhdapaIpaIdps />} />
                  <Route path=":id">
                    <Route
                      path=""
                      element={<AhdapaIpaIdpsTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-saml2-sps">
                  <Route path="" element={<AhdapaSaml2Sps />} />
                  <Route path=":entityId">
                    <Route
                      path=""
                      element={<AhdapaSaml2SpsTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-saml2-idps">
                  <Route path="" element={<AhdapaSaml2Idps />} />
                  <Route path=":localId">
                    <Route
                      path=""
                      element={<AhdapaSaml2IdpsTabs section="settings" />}
                    />
                  </Route>
                </Route>
                <Route path="oauth2-keys">
                  <Route path="" element={<AhdapaKeys />} />
                </Route>
                <Route path="oauth2-nodes">
                  <Route path="" element={<AhdapaNodes />} />
                </Route>
                <Route path="oauth2-audit">
                  <Route path="" element={<AhdapaAudit />} />
                </Route>
              </>
            )}
            {/* Redirect to Active users page if user is logged in and navigates to the root page */}
            <Route path="login" element={<Navigate to={"/"} replace />} />
            <Route path="" element={<Navigate to={"active-users"} replace />} />
            {/* 404 page */}
          </Route>
          <Route path="*" element={<NotFound />} />
        </>
      ) : (
        <>
          <Route path="login" element={<OidcAutoLogin />} />
          <Route path="reset-password">
            <Route path=":uid" element={<ResetPasswordPage />} />
          </Route>
          <Route path="*" element={<Navigate to={"/login"} replace />} />
        </>
      )}
      {/* Browser configuration page */}
      <Route path="browser-config" element={<SetupBrowserConfig />} />
      {/* Sync OTP token page */}
      <Route path="sync-otp" element={<SyncOtpPage />} />
    </Routes>
  );
};
