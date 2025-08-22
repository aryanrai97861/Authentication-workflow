import React, { useState, useEffect, useCallback } from 'react';
import { AgGridReact } from 'ag-grid-react';
import { useNavigate } from 'react-router-dom';
import { leadsAPI } from '../api/leads';
import Navbar from '../components/Navbar';

import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';

const LeadsList = () => {
  const [rowData, setRowData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({});
  
  const navigate = useNavigate();

  // Column definitions for AG Grid
  const columnDefs = [
    {
      headerName: 'Name',
      field: 'name',
      valueGetter: (params) => `${params.data.first_name} ${params.data.last_name}`,
      sortable: true,
      filter: true,
      width: 150,
    },
    {
      headerName: 'Email',
      field: 'email',
      sortable: true,
      filter: true,
      width: 200,
    },
    {
      headerName: 'Phone',
      field: 'phone',
      sortable: true,
      filter: true,
      width: 130,
    },
    {
      headerName: 'Company',
      field: 'company',
      sortable: true,
      filter: true,
      width: 150,
    },
    {
      headerName: 'City',
      field: 'city',
      sortable: true,
      filter: true,
      width: 120,
    },
    {
      headerName: 'State',
      field: 'state',
      sortable: true,
      filter: true,
      width: 100,
    },
    {
      headerName: 'Source',
      field: 'source',
      sortable: true,
      filter: true,
      width: 120,
      cellRenderer: (params) => {
        const sourceMap = {
          website: 'Website',
          facebook_ads: 'Facebook Ads',
          google_ads: 'Google Ads',
          referral: 'Referral',
          events: 'Events',
          other: 'Other',
        };
        return sourceMap[params.value] || params.value;
      },
    },
    {
      headerName: 'Status',
      field: 'status',
      sortable: true,
      filter: true,
      width: 120,
      cellRenderer: (params) => {
        const statusColors = {
          new: 'bg-blue-100 text-blue-800',
          contacted: 'bg-yellow-100 text-yellow-800',
          qualified: 'bg-green-100 text-green-800',
          lost: 'bg-red-100 text-red-800',
          won: 'bg-purple-100 text-purple-800',
        };
        const colorClass = statusColors[params.value] || 'bg-gray-100 text-gray-800';
        return `<span class="px-2 py-1 text-xs font-medium rounded-full ${colorClass}">${params.value.toUpperCase()}</span>`;
      },
    },
    {
      headerName: 'Score',
      field: 'score',
      sortable: true,
      filter: 'agNumberColumnFilter',
      width: 100,
    },
    {
      headerName: 'Lead Value',
      field: 'lead_value',
      sortable: true,
      filter: 'agNumberColumnFilter',
      width: 120,
      valueFormatter: (params) => `$${params.value?.toLocaleString() || 0}`,
    },
    {
      headerName: 'Qualified',
      field: 'is_qualified',
      sortable: true,
      filter: true,
      width: 100,
      cellRenderer: (params) => params.value ? '✓' : '✗',
    },
    {
      headerName: 'Created',
      field: 'createdAt',
      sortable: true,
      filter: 'agDateColumnFilter',
      width: 120,
      valueFormatter: (params) => new Date(params.value).toLocaleDateString(),
    },
    {
      headerName: 'Actions',
      field: 'actions',
      width: 120,
      cellRenderer: (params) => {
        return `
          <div class="flex space-x-2">
            <button 
              class="edit-btn text-indigo-600 hover:text-indigo-900 text-sm font-medium"
              data-id="${params.data._id}"
            >
              Edit
            </button>
            <button 
              class="delete-btn text-red-600 hover:text-red-900 text-sm font-medium"
              data-id="${params.data._id}"
            >
              Delete
            </button>
          </div>
        `;
      },
    },
  ];

  // Load leads data
  const loadLeads = useCallback(async () => {
    try {
      setLoading(true);
      const response = await leadsAPI.getLeads(pagination.page, pagination.limit, filters);
      
      if (response.success) {
        setRowData(response.data);
        setPagination({
          page: response.page,
          limit: response.limit,
          total: response.total,
          totalPages: response.totalPages,
        });
      }
    } catch (error) {
      console.error('Error loading leads:', error);
      alert('Failed to load leads. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [pagination.page, pagination.limit, filters]);

  // Load leads on component mount and when dependencies change
  useEffect(() => {
    loadLeads();
  }, [loadLeads]);

  // Handle cell click events for actions
  const onCellClicked = useCallback((event) => {
    if (event.event.target.classList.contains('edit-btn')) {
      const leadId = event.event.target.getAttribute('data-id');
      navigate(`/leads/edit/${leadId}`);
    } else if (event.event.target.classList.contains('delete-btn')) {
      const leadId = event.event.target.getAttribute('data-id');
      handleDeleteLead(leadId);
    }
  }, [navigate]);

  // Handle delete lead
  const handleDeleteLead = async (leadId) => {
    if (window.confirm('Are you sure you want to delete this lead?')) {
      try {
        const response = await leadsAPI.deleteLead(leadId);
        if (response.success) {
          loadLeads(); // Reload the data
          alert('Lead deleted successfully');
        }
      } catch (error) {
        console.error('Error deleting lead:', error);
        alert('Failed to delete lead. Please try again.');
      }
    }
  };

  // Handle pagination
  const handlePageChange = (newPage) => {
    setPagination(prev => ({ ...prev, page: newPage }));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="mb-6">
            <h1 className="text-3xl font-bold text-gray-900">Leads</h1>
            <p className="mt-2 text-sm text-gray-600">
              Manage your leads and track their progress through the sales pipeline.
            </p>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-indigo-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">T</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Total Leads
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {pagination.total}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">Q</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Qualified Leads
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {rowData.filter(lead => lead.is_qualified).length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-purple-500 rounded-md flex items-center justify-center">
                      <span className="text-white text-sm font-medium">W</span>
                    </div>
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">
                        Won Leads
                      </dt>
                      <dd className="text-lg font-medium text-gray-900">
                        {rowData.filter(lead => lead.status === 'won').length}
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Data Grid */}
          <div className="bg-white shadow rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="ag-theme-alpine" style={{ height: 600, width: '100%' }}>
                <AgGridReact
                  rowData={rowData}
                  columnDefs={columnDefs}
                  defaultColDef={{
                    resizable: true,
                    sortable: true,
                    filter: true,
                  }}
                  pagination={false}
                  onCellClicked={onCellClicked}
                  loading={loading}
                  suppressRowClickSelection={true}
                />
              </div>
              
              {/* Custom Pagination */}
              <div className="mt-4 flex items-center justify-between">
                <div className="text-sm text-gray-700">
                  Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                  {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                  {pagination.total} results
                </div>
                
                <div className="flex space-x-2">
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    disabled={pagination.page <= 1}
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Previous
                  </button>
                  
                  <span className="px-3 py-1 text-sm text-gray-700">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  
                  <button
                    onClick={() => handlePageChange(pagination.page + 1)}
                    disabled={pagination.page >= pagination.totalPages}
                    className="px-3 py-1 text-sm bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Next
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadsList;

