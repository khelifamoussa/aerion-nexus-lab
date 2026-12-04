import {describe,it,expect} from 'vitest';
import {simulate,defaults} from './engine';
import {compareOptimizers} from './optimizers';
import {publicationFigures,plotSVG,figureCSV} from './publicationFigures';
describe('publication evidence',()=>{
 it('does not invent plots without a record',()=>expect(publicationFigures(null,null)).toEqual([]));
 it('generates plots from actual simulations and optimizer records',()=>{
 const p={...defaults,horizon:1},baseline=['PD','PID','PID-FF'].map(m=>simulate(p,m)),optimized=simulate(p,'PID'),comparison=compareOptimizers(p,{budget:8,seeds:[42,43]});
 const figs=publicationFigures({cycle:{baseline,optimized,sensitivity:[]}},comparison);
 expect(figs.length).toBeGreaterThan(20);
 const err=figs.find(f=>f.title==='Euclidean tracking error');expect(err.series[0].points[0]).toEqual([baseline[0].rows[0].t,baseline[0].rows[0].error]);
 const conv=figs.find(f=>f.title==='Mean best-so-far convergence');expect(conv.series[0].points[7][1]).toBeCloseTo(comparison.groups[0].mean,12);
 expect(plotSVG(err)).toContain('<polyline');expect(figureCSV(err)).toContain('series,x,y');
 });
});
