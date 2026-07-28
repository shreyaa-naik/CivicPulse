import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronUp, ChevronDown, Search, Filter, MoreVertical } from 'lucide-react';
import { colors, spacing, borderRadius, typography, transitions } from '../../styles/designSystem';

const Table = ({
  columns = [],
  data = [],
  onRowClick,
  sortable = true,
  filterable = true,
  pagination = true,
  pageSize = 10,
  className = '',
  style = {},
  ...props
}) => {
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const handleSort = (key) => {
    if (!sortable) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const getSortedData = () => {
    if (!sortConfig.key) return data;

    return [...data].sort((a, b) => {
      const aValue = a[sortConfig.key];
      const bValue = b[sortConfig.key];

      if (aValue < bValue) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
  };

  const getFilteredData = () => {
    if (!searchTerm) return getSortedData();

    return getSortedData().filter((row) =>
      columns.some((column) => {
        const value = row[column.key];
        return value && value.toString().toLowerCase().includes(searchTerm.toLowerCase());
      })
    );
  };

  const getPaginatedData = () => {
    if (!pagination) return getFilteredData();

    const startIndex = (currentPage - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return getFilteredData().slice(startIndex, endIndex);
  };

  const totalPages = Math.ceil(getFilteredData().length / pageSize);
  const paginatedData = getPaginatedData();

  const renderSortIcon = (key) => {
    if (sortConfig.key !== key) return null;
    return sortConfig.direction === 'asc' ? (
      <ChevronUp size={16} />
    ) : (
      <ChevronDown size={16} />
    );
  };

  return (
    <div style={{ ...style }} className={className} {...props}>
      {/* Search and Filter */}
      {filterable && (
        <div
          style={{
            display: 'flex',
            gap: spacing.md,
            marginBottom: spacing.lg,
            flexWrap: 'wrap',
          }}
        >
          <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
            <Search
              size={18}
              color={colors.neutral[400]}
              style={{
                position: 'absolute',
                left: spacing.md,
                top: '50%',
                transform: 'translateY(-50%)',
              }}
            />
            <input
              type="text"
              placeholder="Search..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              style={{
                width: '100%',
                padding: `${spacing.sm} ${spacing.md} ${spacing.sm} ${spacing['3xl']}`,
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.md,
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.sm,
                outline: 'none',
                transition: `border-color ${transitions.fast}`,
              }}
              onFocus={(e) => {
                e.target.style.borderColor = colors.primary[600];
              }}
              onBlur={(e) => {
                e.target.style.borderColor = colors.neutral[200];
              }}
            />
          </div>
        </div>
      )}

      {/* Table */}
      <div
        style={{
          overflowX: 'auto',
          border: `1px solid ${colors.neutral[200]}`,
          borderRadius: borderRadius.lg,
          backgroundColor: 'white',
        }}
      >
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            fontFamily: typography.fontFamily,
          }}
        >
          <thead>
            <tr
              style={{
                backgroundColor: colors.neutral[50],
                borderBottom: `2px solid ${colors.neutral[200]}`,
              }}
            >
              {columns.map((column) => (
                <th
                  key={column.key}
                  onClick={() => handleSort(column.key)}
                  style={{
                    padding: spacing.md,
                    textAlign: 'left',
                    fontWeight: typography.fontWeight.semibold,
                    fontSize: typography.fontSize.sm,
                    color: colors.neutral[700],
                    cursor: sortable ? 'pointer' : 'default',
                    userSelect: 'none',
                    whiteSpace: 'nowrap',
                    display: 'flex',
                    alignItems: 'center',
                    gap: spacing.xs,
                  }}
                >
                  {column.label}
                  {sortable && renderSortIcon(column.key)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length}
                  style={{
                    padding: spacing['3xl'],
                    textAlign: 'center',
                    color: colors.neutral[500],
                    fontSize: typography.fontSize.sm,
                  }}
                >
                  No data available
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <motion.tr
                  key={rowIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: rowIndex * 0.05 }}
                  onClick={() => onRowClick?.(row)}
                  style={{
                    borderBottom: `1px solid ${colors.neutral[100]}`,
                    cursor: onRowClick ? 'pointer' : 'default',
                    transition: `background-color ${transitions.fast}`,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.backgroundColor = colors.neutral[50];
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.backgroundColor = 'transparent';
                  }}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      style={{
                        padding: spacing.md,
                        fontSize: typography.fontSize.sm,
                        color: colors.neutral[700],
                      }}
                    >
                      {column.render ? column.render(row[column.key], row) : row[column.key]}
                    </td>
                  ))}
                </motion.tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {pagination && totalPages > 1 && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: spacing.lg,
            flexWrap: 'wrap',
            gap: spacing.md,
          }}
        >
          <div
            style={{
              fontSize: typography.fontSize.sm,
              color: colors.neutral[600],
              fontFamily: typography.fontFamily,
            }}
          >
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, getFilteredData().length)} of{' '}
            {getFilteredData().length} entries
          </div>

          <div
            style={{
              display: 'flex',
              gap: spacing.sm,
            }}
          >
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              style={{
                padding: `${spacing.xs} ${spacing.md}`,
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.sm,
                backgroundColor: currentPage === 1 ? colors.neutral[100] : 'white',
                color: currentPage === 1 ? colors.neutral[400] : colors.neutral[700],
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.sm,
                transition: `all ${transitions.fast}`,
              }}
            >
              Previous
            </button>

            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                onClick={() => setCurrentPage(page)}
                style={{
                  padding: `${spacing.xs} ${spacing.md}`,
                  border: `1px solid ${colors.neutral[200]}`,
                  borderRadius: borderRadius.sm,
                  backgroundColor: page === currentPage ? colors.primary[600] : 'white',
                  color: page === currentPage ? 'white' : colors.neutral[700],
                  cursor: 'pointer',
                  fontFamily: typography.fontFamily,
                  fontSize: typography.fontSize.sm,
                  transition: `all ${transitions.fast}`,
                }}
              >
                {page}
              </button>
            ))}

            <button
              onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={{
                padding: `${spacing.xs} ${spacing.md}`,
                border: `1px solid ${colors.neutral[200]}`,
                borderRadius: borderRadius.sm,
                backgroundColor: currentPage === totalPages ? colors.neutral[100] : 'white',
                color: currentPage === totalPages ? colors.neutral[400] : colors.neutral[700],
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontFamily: typography.fontFamily,
                fontSize: typography.fontSize.sm,
                transition: `all ${transitions.fast}`,
              }}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Table;
