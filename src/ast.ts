export type Kind= "IDENTIFIER" | "STRING" | "NUMBER" | "DIMENSION" | "HEX" | "LBRACE" | "RBRACE" | "COLON" | "SEMI" | "EOF";
export type Token = {
    kind: Kind;
    value: string;
};
const sizeToken: Token = {
    kind: "STRING",
    value: "32px"
};
const myToken: Token = {
    kind: "IDENTIFIER", 
    value: "heading"
};
const colorToken: Token = {
    kind: "IDENTIFIER",
    value: "blue"
};
