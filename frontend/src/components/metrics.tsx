import type { GridRowsProp, GridColDef } from '@mui/x-data-grid';
import { DataGrid } from '@mui/x-data-grid';


export default function Metrics(props: {n:number} ) {
    return (
        <div className='metrics' style={styleSheet.metrics}>
            <div className='chart' style={styleSheet.chart}>
                <div>Grafica XXXXX</div>
            </div>
            <div className='numbers' style={styleSheet.numbers}>
                <div>Metricas: {props.n}</div>
            </div>
        </div>
    )
}

const styleSheet: { metrics: React.CSSProperties; chart: React.CSSProperties; numbers: React.CSSProperties;} = {
    metrics: {
        width: "100%",
        height: "100%",
        backgroundColor: "#ffffff",
        display:"flex",
        alignItems: "space-around"
    },
    chart: {
        width: "80%",
        height: "100%",
        padding: "100px",
        backgroundColor: "#fafafa",
        justifyContent: "center",
        alignItems: "center",

    },
    numbers: {
        width: "80%",
        height: "100%",
        padding: "100px",
        backgroundColor: "#fafafa",
        justifyContent: "center",
        alignItems: "center"
    },
}