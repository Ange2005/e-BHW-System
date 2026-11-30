import { Field } from '../../../components/ui'
export default function Filters({filters,F}) { const batch = false; return (
      <div className="card filters">
        <input
          placeholder={batch
            ? 'Search medicine, strength or batch'
            : 'Search patient, ID or medicine'}
          value={filters.q}
          onChange={e => F({ ...filters, q: e.target.value })}
        />

        {batch ? (
          <select value={filters.status}
            onChange={e => F({ ...filters, status: e.target.value })}>
            {['', 'In Stock', 'Low Stock', 'Out of Stock',
              'Not configured'].map(x => (
              <option key={x} value={x}>
                {x || 'All stock'}
              </option>
            ))}
          </select>
        ) : (
          ['from', 'to'].map(k => (
            <Field key={k} label={k === 'from' ? 'From' : 'To'}>
              <input type="date" value={filters[k]}
                onChange={e => F({
                  ...filters, [k]: e.target.value
                })}/>
            </Field>
          ))
        )}
      </div>

 ) }
