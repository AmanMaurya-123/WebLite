import type { Token } from "./ast.js";

function readSymbol(char: string): Token | undefined {
    if (char === "{" ) {
        return {
            kind: "LBRACE",
            value: "{"
        };
    } 
    if (char === "}") {
        return {
            kind: "RBRACE",
            value: "}"
        }
    }
    if (char === ":") {
        return {
            kind: "COLON",
            value: ":"
        }
    }
    if (char === ";") {
        return {
            kind: "SEMI",
            value: ";"
        }
    }
    return undefined;
}


export function tokenize(source: string): Token[] {
    const result: Token[] = [];
    let index = 0;
    while (index < source.length) {
        if (source[index]) {
            const char = source[index];
            if(/\s/.test(char)){
                index++;
                continue;
            }
            //Is it for the letter
            if(isLetter(char)){
                let word = readword(source.slice(index));
                result.push({
                    kind: "IDENTIFIER",
                    value : word
                });
                index += word.length;
                continue;
            }
            //Is it for the number
            if(isDigit(char)){
                let NUMBER = readnumber(source.slice(index));
                let unit = readword(source.slice(index + NUMBER.length));
                if(source[index + NUMBER.length] === "%"){
                    unit = "%";
                }
                if(unit !== "") {
                    result.push({
                        kind: "DIMENSION",
                        value: NUMBER + unit
                    })
                } else {
                    result.push({
                        kind: "NUMBER",
                        value: NUMBER
                    })
                }
                index += NUMBER.length + unit.length;
                continue;
            }
            if(char === "#") {
                let hex = readhex(source.slice(index +1));
                result.push({
                    kind: "HEX",
                    value: "#" + hex
                })
                index += hex.length +1;
                continue;
            }
            if(char === '"') {
                let string = readstring(source.slice(index +1));
                if(source[index + string.length + 1] !== '"') {
                    throw new Error("Missing closing quotation mark");
                }
                result.push({
                    kind: "STRING",
                    value: string
                })
                index += string.length +2;
                continue;
            }
            const token = readSymbol(char);
            if (token !== undefined) {
                result.push(token)
            } else {
                throw new Error(`The given character is invalid ${char} and ${index}`)
            }
        }
        index++
    }
    result.push({
        kind: "EOF",
        value: ""
    })
    return result;
}

function isLetter(char: string): boolean {
    return /[a-zA-Z]/.test(char)
}

function isDigit(char: string): boolean{
    return /[0-9]/.test(char)
}

function isHexDigit(char: string): boolean{
    return /[a-fA-F0-9]/.test(char)
}

function readword(source: string): string {
    let word = "";
    for (const char of source) {
        const token = isLetter(char);
        if (token || char === "-") {
            word += char
        } else {
            break
        }
    }
    return word
}


function readnumber(source: string): string {
    let numberText = "";
    for (const char of source) {
        const token = isDigit(char);
        if (token) {
            numberText += char
        } else {
            break
        }
    }
    return numberText
}

function readhex(source: string): string {
    let numberText = "";
    for (const char of source) {
        const token = isHexDigit(char);
        if (token) {
            numberText += char
        } else {
            break
        }
    }
    return numberText
}

function readstring(source: string): string {
    let word = "";
    for (const char of source) {
        if (char !== '"') {
            word += char
        } else {
            break
        }
    }
    return word
}
