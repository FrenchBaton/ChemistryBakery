class AtomCellPosition{
    #x;
    #y;
    constructor(x,y){
        this.#x = x
        this.#y = y
    }
    get get(){
        return [this.#x, this.#y]
    }
}


class AtomCellVisual{
    #color
    #symbol
    constructor(color,symbol){
        this.#color = color
        this.#symbol = symbol
    }

    get get(){
        return [this.#color, this.#symbol]
    }
}


class AtomCell{
    #position
    #visual
    #atomic_number

    constructor(rawVisualCell){
        // console.log(rawVisualCell)
        let{category_color, symbol, 
            grid_row, grid_column, 
            atomic_number} = rawVisualCell
        this.#position = new AtomCellPosition(grid_column, grid_row)
        this.#visual = new AtomCellVisual(category_color, symbol)
        this.#atomic_number = atomic_number
    }

    get position(){
        return this.#position.get
    }

    get visual(){
        return this.#visual.get
    }

    get atomic_number(){
        return this.#atomic_number
    }
}


class TableManager{
    #allCells 
    //#lockColor
    #templateCell
    #cellBox

    constructor(){
        this.#allCells = []
        this.#cellBox = document.getElementById("periodic-table-box")
        this.#templateCell = document.getElementById("template-cell")
        //this.#lockColor = rgba(0, 0, 0, 0.23);
    }

    #visualizeCell(cell,status){
        let atomic_number = cell.atomic_number
        let [color, symbol] = cell.visual
        let [pCol, pRow] = cell.position

        let t = this.#templateCell.content.cloneNode('true')
        let cellEl = t.querySelector(".cell-el");

        
        cellEl.style.gridColumn = pCol
        cellEl.style.gridRow = pRow
        t.querySelector(".atomic_number").textContent = atomic_number
        t.querySelector(".symbol").textContent = symbol

        if(!status) {
            cellEl.classList.add('lock-cell')
            cellEl.style.backgroundColor = `color-mix(in srgb, ${color}, black 70%)`;
        }
        else{
            cellEl.style.backgroundColor = color
        }
        
        this.#cellBox.append(t)
    }

    renderCells(atomInfos){
        if(this.#allCells == []){
            console.log("TableManager: doesn`t have cells. pls upload them")
            return
        }
        if(this.#allCells.length != atomInfos.length){
            console.log("TableManager: allCells.length != atomInfos.length")
            return
        }
        for (let i = 0; i < atomInfos.length; i++) {
            this.#visualizeCell(this.#allCells[i],atomInfos[i].status)
        }
    }
    uploadCells(rawVisualCells){
        rawVisualCells.forEach(rawCell => {
            this.#allCells.push(new AtomCell(rawCell))
        });
        console.log("TableManager: upload cells finish")
    }
}

